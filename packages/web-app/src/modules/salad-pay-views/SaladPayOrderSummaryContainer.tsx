import type { CoinbaseEmailState } from '../../account/coinbase-email.ts'
import { useCoinbaseEmailState } from '../../account/coinbase-email.ts'
import { useExternalState } from '../../app/external-state.ts'
import type { RootStore } from '../../Store'
import { useStore } from '../../Store'
import type { RewardState } from '../reward'
import type { SaladPayState, SaladPayStore } from '../salad-pay'
import { SaladPayOrderSummaryPage } from './components'

/** What the order summary is given: the payout destination, which a Coinbase reward needs. */
interface OwnProps {
  coinbaseEmail: CoinbaseEmailState
  /** The balance the user can spend. */
  currentBalance: number
  /** The order shown, and whether it is being redeemed. */
  order: SaladPayState
  /** The reward cache and the reward being redeemed. */
  rewards: RewardState
}

const mapStoreToProps = (rootStore: RootStore, store: SaladPayStore, props: OwnProps): any => ({
  availableBalance: props.currentBalance,
  processing: props.order.processing,
  request: props.order.currentRequestOptions,
  reward: props.rewards.lastRewardId === undefined ? undefined : props.rewards.rewards.get(props.rewards.lastRewardId),
  coinbaseEmail: props.coinbaseEmail.email,
  isCoinbaseEmailLoading: props.coinbaseEmail.isLoading,
  isCoinbaseEmailLoadError: props.coinbaseEmail.isLoadError,
  loadCoinbaseEmail: rootStore.coinbaseEmail.loadEmail,
  onClose: () => {
    store.abort()
    store.goBackToReward()
  },
  onAbort: store.abort,
  onConfirm: store.confirmPayment,
})

/** The SaladPay order summary. It reads the saved Coinbase email and passes it down. */
export const SaladPayOrderSummaryContainer = () => {
  const store = useStore()
  const { saladPay } = store
  return (
    <SaladPayOrderSummaryPage
      {...mapStoreToProps(store, saladPay, {
        coinbaseEmail: useCoinbaseEmailState(store.coinbaseEmail),
        currentBalance: useExternalState(store.balance.state).currentBalance,
        order: useExternalState(saladPay.state),
        rewards: useExternalState(store.rewards.state),
      })}
    />
  )
}
