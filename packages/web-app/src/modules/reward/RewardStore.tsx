import type { AxiosInstance, AxiosResponse } from 'axios'
import Axios from 'axios'
import { v4 as uuidv4 } from 'uuid'
import type { ExternalState } from '../../app/external-state.ts'
import { createExternalState } from '../../app/external-state.ts'
import { config } from '../../config'
import type { RootStore } from '../../Store'
import { SaladError } from '../../data/salad-error.ts'
import { trackStoreSearchConversion } from '../../search/store-search-events.ts'
import { isProblemDetail } from '../../utils'
import { ChallengeSudoModeTrigger } from '../auth'
import { coinbaseEmailAccountAnchor } from '../coinbase/constants'
import type { NotificationMessage } from '../notifications/models'
import { NotificationMessageCategory } from '../notifications/models'
import type { ProfileStore } from '../profile'
import { isRenderReward } from '../render'
import type { SaladPayOrderHandlers, SaladPaymentRequestOptions } from '../salad-pay'
import { RewardVaultStatus } from '../vault/models'
import {
  redemptionsEndpointPath,
  rewardsEndpointPath,
  rewardsRecommendationsEndpointPath,
  selectedRewardEndpointPath,
} from './constants'
import type { Reward } from './models/Reward'
import type { RewardResource } from './models/RewardResource'
import { rewardFromResource } from './utils'

const timeoutMessage = 'request-timeout'

/**
 * Problem `type` codes returned on a `400` when a redemption is rejected because the account is missing a prerequisite
 * (e.g. a RENDER associated token account). The API returns these as RFC 7807 problem responses carrying a
 * human-readable message, so we surface that message rather than hardcoding copy. Each prerequisite code is handled in
 * its own branch (consistent with the other problem-type branches); any new `redemptions:requires:*` code must be added
 * here explicitly. When the API omits a `title` or `detail` we fall back to problem-specific copy rather than generic
 * copy.
 */
export const renderTokenAccountRequiredProblemType = 'redemptions:requires:renderTokenAccount'

/**
 * Problem `type` codes returned on a `400` when a RENDER redemption is rejected because of a problem with the quoted
 * exchange rate that the client attached to the request.
 *
 * - `exchangeRateDrift` means the RENDER/USD price the Chef was quoted has moved too far from the live rate for the
 *   redemption to honor it. This is user-facing and expected to happen occasionally (quotes are time-sensitive): we
 *   show the Chef a toast explaining the quote changed and send them back to the reward detail page, where the
 *   price-quote polling re-fetches and displays the updated quote so they can review and try again.
 * - `exchangeRateRequired` means the request reached the API without a `quotedExchangeRate`. Since the web app always
 *   attaches the rate for RENDER redemptions, this is a defensive/dev-facing code that should never occur in practice;
 *   we fail gracefully with a generic error toast + the same navigate-back behavior and log it for diagnosis.
 */
export const renderExchangeRateDriftProblemType = 'redemptions:invalid:exchangeRateDrift'
export const renderExchangeRateRequiredProblemType = 'redemptions:invalid:exchangeRateRequired'

/**
 * Problem `type` codes returned on a `400` when a Coinbase cash-out is refused before anything is charged.
 *
 * - `coinbaseRegionUnsupported` means Coinbase already refused a send to this Coinbase email because it doesn't support
 *   sending crypto to the account's country.
 * - `coinbaseCashoutsPaused` means Coinbase cash-outs are paused on the account after several failed attempts.
 *
 * We surface the API's `title`/`detail` when present and fall back to the copy below otherwise.
 */
export const coinbaseRegionUnsupportedProblemType = 'redemptions:coinbaseRegionUnsupported'
export const coinbaseCashoutsPausedProblemType = 'redemptions:coinbaseCashoutsPaused'
export const coinbaseRegionUnsupportedMessage =
  "Coinbase doesn't support crypto sends to your country, so this reward isn't available for your Coinbase account. Choose a different reward or update your Coinbase email."
export const coinbaseCashoutsPausedMessage =
  'Coinbase cash-outs are paused on your account after several failed attempts. Try again in a few days or contact support.'

/** The reward cache, the target reward, and the redemption's progress, which pages read with `useExternalState`. */
export interface RewardState {
  /** The rewards fetched so far, by id. */
  rewards: Map<string, Reward>
  /** The target reward's id, if the user has one. */
  selectedTargetRewardId: string | undefined
  /** The rewards recommended as a target. */
  recommendedRewards: Reward[]
  /** Whether a redemption is under way. */
  isRedeeming: boolean
  /** Whether the review after a redemption is open. */
  isReviewing: boolean
  /** Whether the target reward is being changed. */
  isSelecting: boolean
  /** The reward of the redemption under way or last attempted. */
  lastRewardId: string | undefined
}

/** Returns the target reward from `state`, if the user has one and it is cached. */
export const selectedTargetRewardOf = ({ rewards, selectedTargetRewardId }: RewardState): Reward | undefined =>
  selectedTargetRewardId ? rewards.get(selectedTargetRewardId) : undefined

/**
 * Rewards and redemption. The state is held outside MobX (`state`), which pages read with `useExternalState`; the
 * actions keep the MobX store's steps and order.
 */
export class RewardStore {
  /** The SaladPay order summary, which `redeemReward` opens. Tests replace it. */
  private saladPayCheckout?: {
    open: (options: SaladPaymentRequestOptions, handlers: SaladPayOrderHandlers) => void
    show: () => void
    complete: (reason: 'success' | 'fail', isProtectedActionVerifyRequired?: boolean) => void
  }

  private get checkout() {
    return this.saladPayCheckout ?? this.store.saladPay
  }

  /** The rewards, the target reward and the redemption's progress. A change makes a new state. */
  public readonly state: ExternalState<RewardState> = createExternalState<RewardState>({
    rewards: new Map<string, Reward>(),
    selectedTargetRewardId: undefined,
    recommendedRewards: [],
    isRedeeming: false,
    isReviewing: false,
    isSelecting: false,
    lastRewardId: undefined,
  })

  private requiresFurtherAction: boolean = false

  private lastRedemptionId?: string = undefined

  /** The rewards recommended as a target. */
  get recommendedRewards(): Reward[] {
    return this.state.get().recommendedRewards
  }

  /** Whether a redemption is under way. */
  get isRedeeming(): boolean {
    return this.state.get().isRedeeming
  }

  /** Whether the review after a redemption is open. */
  get isReviewing(): boolean {
    return this.state.get().isReviewing
  }

  /** Whether the target reward is being changed. */
  get isSelecting(): boolean {
    return this.state.get().isSelecting
  }

  /** The reward of the redemption under way or last attempted. */
  get lastRewardId(): string | undefined {
    return this.state.get().lastRewardId
  }

  /** Caches `reward`, replacing the cached copy. */
  private cacheReward(reward: Reward): void {
    this.state.update({ rewards: new Map(this.state.get().rewards).set(reward.id, reward) })
  }

  get currentRedemptionId(): string | undefined {
    return this.lastRedemptionId
  }

  private checkIfFurtherActionIsRequired(reward: Reward) {
    const hasMinecraftUsername = this.profile.currentProfile?.extensions?.minecraftUsername != null
    const requiresMinecraft = reward?.tags?.includes('requires-minecraft-username') && !hasMinecraftUsername

    if (requiresMinecraft) {
      this.requiresFurtherAction = true
      this.store.notifications.sendNotification({
        category: NotificationMessageCategory.FurtherActionRequired,
        title: 'You need a Minecraft Username to redeem this reward.',
        message: 'Go to your account page to add your Minecraft Username.',
        autoClose: false,
        onClick: () => this.store.routing.push('/account/summary'),
        type: 'error',
      })
    }
  }

  private readonly store: RootStore

  private readonly axios: AxiosInstance

  private readonly profile: ProfileStore

  constructor(store: RootStore, axios: AxiosInstance, profile: ProfileStore) {
    this.store = store
    this.axios = axios
    this.profile = profile
  }

  fetchReward = async (rewardId?: string): Promise<void> => {
    if (rewardId) {
      const res: AxiosResponse<RewardResource> = await this.axios.get(`${rewardsEndpointPath}/${rewardId}`)
      const reward: Reward = rewardFromResource(res.data)
      this.cacheReward(reward)
    }
  }

  /** Puts a reward the reward page fetched into the cache, which redemption, SaladPay, and the vault read. */
  setReward = (reward: Reward): void => {
    this.cacheReward(reward)
  }

  getReward = (id?: string): Reward | undefined => {
    if (id === undefined) return undefined
    return this.state.get().rewards.get(id)
  }

  /** The set of reward ids with an in-flight {@link ensureRewardLoaded} fetch, used to dedupe concurrent requests. */
  private loadingRewardIds = new Set<string>()

  /**
   * Lazily loads a reward's full data into the shared {@link rewards} cache when it is not already present.
   *
   * The list/card views (storefront, search) only have lean reward payloads that omit `tags`, so they cannot tell a
   * RENDER reward from a regular one or price it. This lets those views fetch the authoritative reward — the same data
   * the detail page uses — to resolve RENDER pricing. It is a no-op when the reward is already cached or a fetch for it
   * is already in flight, and it swallows errors so a failed lookup simply leaves the view on its fallback price.
   */
  ensureRewardLoaded = (id?: string): void => {
    if (!id || this.state.get().rewards.has(id) || this.loadingRewardIds.has(id)) {
      return
    }
    this.loadingRewardIds.add(id)
    Promise.resolve(this.fetchReward(id))
      .catch(() => {})
      .finally(() => this.loadingRewardIds.delete(id))
  }

  public get selectedTargetReward(): Reward | undefined {
    return selectedTargetRewardOf(this.state.get())
  }

  fetchSelectedTargetReward = async (): Promise<void> => {
    const res = await this.axios.get(selectedRewardEndpointPath)
    await this.fetchReward(res.data.rewardId)
    this.state.update({ selectedTargetRewardId: res.data.rewardId })
  }

  setSelectedTargetReward = async (reward: Reward): Promise<void> => {
    //Ensures that the user is logged in
    try {
      await this.store.auth.login()
    } catch {
      return
    }

    const request = {
      rewardId: reward.id,
    }

    this.state.update({ isSelecting: true })

    try {
      const res = await this.axios.patch(selectedRewardEndpointPath, request)
      this.state.update({ selectedTargetRewardId: res.data.rewardId })
      this.cacheReward(reward)
      if (reward) this.store.analytics.trackSelectedReward(reward)
    } catch (error) {
      console.error(error)
    } finally {
      this.state.update({ isSelecting: false })
    }
  }

  removeSelectedTargetReward = async (): Promise<void> => {
    const request = {
      rewardId: undefined,
    }

    this.state.update({ isSelecting: true })

    try {
      const res = await this.axios.patch(selectedRewardEndpointPath, request)
      this.state.update({ selectedTargetRewardId: res.data.rewardId })
    } catch (error) {
      console.error(error)
    } finally {
      this.state.update({ isSelecting: false })
    }
  }

  fetchRecommendedRewards = async (): Promise<void> => {
    try {
      const res = await this.axios.get(rewardsRecommendationsEndpointPath)
      this.state.update({ recommendedRewards: res.data.map(rewardFromResource) })
    } catch (error) {
      console.error(error)
    }
  }

  redeemReward = async (reward: Reward): Promise<void> => {
    this.checkIfFurtherActionIsRequired(reward)
    if (this.requiresFurtherAction) {
      this.requiresFurtherAction = false
      return
    }

    if (this.lastRedemptionId === undefined || this.lastRewardId !== reward.id) {
      this.lastRedemptionId = uuidv4()
      this.state.update({ lastRewardId: reward.id })
    }

    if (this.isRedeeming) {
      console.log('Already redeeming reward, skipping')
      return
    }
    //Ensures that the user is logged in
    try {
      await this.store.auth.login()
    } catch {
      return
    }

    const isProtectRewardsRedemptionEnabled = this.store.profile.currentProfile?.redemptionTfaEnabled
    if (isProtectRewardsRedemptionEnabled) {
      const challengeSudoModeResponse = await this.store.sudo.challengeSudoMode(ChallengeSudoModeTrigger.RewardRedeem)
      if (challengeSudoModeResponse === null) {
        return
      }
    }

    this.state.update({ isRedeeming: true })

    //Opens a SaladPay order for the reward. The order summary page confirms it (finishRedemption) or the Chef leaves it
    //(endRedemption); either way the redemption ends there.
    this.checkout.open(
      {
        total: {
          label: 'Total',
          amount: reward.price,
        },
        displayItems: [
          {
            label: reward.name,
            amount: reward.price,
          },
        ],
      },
      {
        confirm: () => this.finishRedemption(reward),
        abort: () => this.endRedemption(),
      },
    )

    this.store.analytics.trackSaladPayOpened(reward)

    //Shows the SaladPay UI
    this.checkout.show()
  }

  /** Ends a redemption whose order the Chef left without confirming. */
  private endRedemption = async (): Promise<void> => {
    await this.store.balance.refreshBalance()
    await this.store.balance.refreshBalanceHistory()
    this.state.update({ isRedeeming: false })
    console.error('Cleared isRedeeming flag')
  }

  /** Redeems the reward whose order the Chef confirmed, and ends the redemption. */
  private finishRedemption = async (reward: Reward): Promise<void> => {
    const response = {
      details: { transactionToken: 'hello' },
      complete: (...args: [reason: 'success' | 'fail', isProtectedActionVerifyRequired?: boolean]) =>
        this.checkout.complete(...args),
    }

    try {
      console.log(`Completed SaladPay transaction ${response?.details.transactionToken}`)

      // RENDER redemptions are priced against a live, time-sensitive RENDER/USD quote. Attach the exact rate the Chef
      // was shown (the value the store is already holding and rendering the "you'll receive X RENDER" figure from) so
      // the API can honor that quote or reject it with `exchangeRateDrift` if the live rate has moved too far. We reuse
      // the state value rather than re-fetching so the quoted rate matches what the user actually saw.
      const quotedExchangeRate = isRenderReward(reward) ? this.store.render.exchangeRate?.rate : undefined

      const newRedemption = await this.axios.post(
        redemptionsEndpointPath,
        {
          id: this.lastRedemptionId,
          price: reward.price,
          rewardId: reward.id,
          ...(quotedExchangeRate !== undefined ? { quotedExchangeRate } : {}),
        },
        { timeoutErrorMessage: timeoutMessage },
      )

      // The API can accept the request and still refuse the redemption: it answers 200 with a `failed` item, nothing
      // charged, and no reason given. Treat that as a failure, not an order.
      if (newRedemption?.data?.status === RewardVaultStatus.FAILED) {
        response?.complete('fail')
        this.clearRedemptionInfo()
        this.store.notifications.sendNotification({
          category: NotificationMessageCategory.Error,
          title: "Sorry, Chef! We couldn't complete this redemption.",
          message: "Your balance wasn't charged. Please contact support if this keeps happening.",
          autoClose: false,
          onClick: () => window.open('https://support.salad.com', '_blank'),
          type: 'error',
        })
        return
      }

      if (newRedemption) {
        const reward = newRedemption.data
        reward.timestamp = new Date(reward.timestamp)

        this.store.vault.addRewardToRedemptionsList(reward)
      }

      // Analytics only, and it never throws: counts the redemption for the store search that found the reward.
      trackStoreSearchConversion(
        () =>
          config.searchProvider === 'algolia'
            ? { applicationId: config.algoliaApplicationId, searchKey: config.algoliaSearchKey }
            : undefined,
        reward.id,
        this.store.profile.currentProfile?.id,
      )

      //Completes the transaction and closes SaladPay
      response?.complete('success')
      this.clearRedemptionInfo()

      this.state.update({ isReviewing: true })
    } catch (error) {
      if (Axios.isAxiosError(error) || error instanceof SaladError) {
        const errorResponse = error.response
        const isProtectedActionVerifyRequired =
          errorResponse?.status === 401 && !!this.store.sudo.get().pendingProtectedAction

        response?.complete('fail', isProtectedActionVerifyRequired)
        if (isProtectedActionVerifyRequired) {
          return
        } else {
          let notification: NotificationMessage | undefined

          switch (errorResponse?.status) {
            case 404:
              this.clearRedemptionInfo()
              notification = {
                category: NotificationMessageCategory.Error,
                title: 'Sorry, Chef! This reward is unavailable.',
                message: "Looks like we're fresh out of that. Head to the Storefront to browse more great rewards.",
                autoClose: false,
                onClick: () => this.store.routing.push('/store'),
                type: 'error',
              }
              break
            case 409:
              this.clearRedemptionInfo()
              notification = {
                category: NotificationMessageCategory.Redemption,
                title: `Thank you for ordering ${reward.name}!`,
                message: 'Congrats on your pick! Your item is on its way. Check your reward vault for more details.',
                onClick: () => this.store.routing.push('/store/vault'),
                autoClose: false,
              }
              break
            case 400:
              this.clearRedemptionInfo()
              const data = errorResponse.data as unknown
              if (isProblemDetail(data)) {
                if (data.type === 'redemptions:invalid:price') {
                  this.fetchReward(reward.id)
                  notification = {
                    category: NotificationMessageCategory.Error,
                    title: 'Uh-oh! The reward price has changed.',
                    message:
                      'Our vendors updated the price of this item. Please try again or return to the Storefront.',
                    autoClose: false,
                    onClick: () => this.store.routing.push(`/rewards/${reward.id}`),
                    type: 'error',
                  }
                } else if (data.type === renderExchangeRateDriftProblemType) {
                  // The RENDER/USD quote the Chef was shown has drifted too far from the live rate for the API to
                  // honor it. Send them back to the reward detail page, where the price-quote polling re-fetches and
                  // displays the updated quote so they can review the new amount and try again. The API returns a
                  // human-readable message in the problem body, so surface that when present.
                  const title = typeof data.title === 'string' && data.title ? data.title : undefined
                  const detail = typeof data.detail === 'string' && data.detail ? data.detail : undefined
                  notification = {
                    category: NotificationMessageCategory.Error,
                    title: title ?? 'Uh-oh! The RENDER exchange rate has changed.',
                    message:
                      detail ??
                      'The RENDER price moved while you were checking out. Please review the updated quote and try again.',
                    autoClose: false,
                    onClick: () => this.store.routing.push(`/rewards/${reward.id}`),
                    type: 'error',
                  }
                  this.store.routing.push(`/rewards/${reward.id}`)
                } else if (data.type === renderExchangeRateRequiredProblemType) {
                  // Defensive: the web app always attaches `quotedExchangeRate` for RENDER redemptions, so a missing
                  // rate points at an integration bug rather than normal user flow. Fail gracefully with a generic
                  // error toast + the same navigate-back behavior, and log it so the integration issue is diagnosable.
                  console.error(
                    'RewardStore -> redeemReward: RENDER redemption rejected for missing quotedExchangeRate',
                    data,
                  )
                  notification = {
                    category: NotificationMessageCategory.Error,
                    title: 'Uh-oh! We could not complete your redemption.',
                    message: 'Something went wrong with the RENDER quote. Please return to the reward and try again.',
                    autoClose: false,
                    onClick: () => this.store.routing.push(`/rewards/${reward.id}`),
                    type: 'error',
                  }
                  this.store.routing.push(`/rewards/${reward.id}`)
                } else if (data.type === coinbaseRegionUnsupportedProblemType) {
                  const title = typeof data.title === 'string' && data.title ? data.title : undefined
                  const detail = typeof data.detail === 'string' && data.detail ? data.detail : undefined
                  notification = {
                    category: NotificationMessageCategory.Error,
                    title: title ?? 'Coinbase cash-out unavailable',
                    message: detail ?? coinbaseRegionUnsupportedMessage,
                    autoClose: false,
                    onClick: () => this.store.routing.push(coinbaseEmailAccountAnchor),
                    type: 'error',
                  }
                } else if (data.type === coinbaseCashoutsPausedProblemType) {
                  const title = typeof data.title === 'string' && data.title ? data.title : undefined
                  const detail = typeof data.detail === 'string' && data.detail ? data.detail : undefined
                  notification = {
                    category: NotificationMessageCategory.Error,
                    title: title ?? 'Coinbase cash-outs paused',
                    message: detail ?? coinbaseCashoutsPausedMessage,
                    autoClose: false,
                    type: 'error',
                  }
                } else if (data.type === 'redemptions:requires:minecraftUsername') {
                  notification = {
                    category: NotificationMessageCategory.FurtherActionRequired,
                    title: 'You need a Minecraft Username to redeem this reward.',
                    message: 'Go to your account page to add your Minecraft Username.',
                    autoClose: false,
                    onClick: () => this.store.routing.push('/account/summary'),
                    type: 'error',
                  }
                } else if (data.type === renderTokenAccountRequiredProblemType) {
                  // The redemption was rejected because the account is missing a RENDER associated token account.
                  // The API returns a human-readable message in the problem body, so surface that instead of
                  // hardcoding copy, and send the user back to the reward detail page to resolve the issue.
                  const title = typeof data.title === 'string' && data.title ? data.title : undefined
                  const detail = typeof data.detail === 'string' && data.detail ? data.detail : undefined
                  notification = {
                    category: NotificationMessageCategory.Error,
                    title: title ?? 'RENDER token account required',
                    message: detail ?? 'A render token account is required',
                    autoClose: false,
                    onClick: () => this.store.routing.push(`/rewards/${reward.id}`),
                    type: 'error',
                  }
                  this.store.routing.push(`/rewards/${reward.id}`)
                } else if (data.type === 'redemptions:dailySpendLimitExceeded') {
                  notification = {
                    category: NotificationMessageCategory.Error,
                    title: 'Daily redemption limit has been reached.',
                    message:
                      "Sorry, Chef! It looks like you've reached your daily redemption limit. Click here to learn more about daily limits, and come back tomorrow.",
                    autoClose: false,
                    onClick: () =>
                      window.open('https://support.salad.com/faq/your-account/is-there-a-withdrawal-limit', '_blank'),
                    type: 'error',
                  }
                } else if (data.type === 'redemptions:notEnoughXp') {
                  notification = {
                    category: NotificationMessageCategory.Error,
                    title: 'Redemption Error',
                    message:
                      'This Salad account is too new to redeem. Please keep chopping with Salad and try again later.',
                    autoClose: false,
                    type: 'error',
                  }
                }
              }
              break
          }

          if (notification == null) {
            notification = {
              category: NotificationMessageCategory.Error,
              title: `Uh Oh. Something went wrong.`,
              message: error.message || 'Please try again later',
              autoClose: false,
              type: 'error',
            }
          }

          this.store.notifications.sendNotification(notification)
        }
      }
    } finally {
      await this.store.balance.refreshBalance()
      await this.store.balance.refreshBalanceHistory()
      this.state.update({ isRedeeming: false })
      console.error('Cleared isRedeeming flag')
    }
  }

  clearRedemptionInfo = (): void => {
    this.lastRedemptionId = undefined
    this.state.update({ lastRewardId: undefined })
  }

  finishReview = (): void => {
    this.state.update({ isReviewing: false })
  }

  /**
   * Forgets the target reward and the recommended rewards of the user who signed out. The last redemption's id and
   * reward are left as they were; who may reuse them is a separate decision. The reward cache is public and stays.
   */
  resetUserData = (): void => {
    this.state.update({ selectedTargetRewardId: undefined, recommendedRewards: [] })
  }
}
