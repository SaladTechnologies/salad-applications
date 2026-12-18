import type { ClickStorage } from './search-events.ts'
import { sendSearchConversion } from './search-events.ts'
import { anonymousUserToken } from './user-token.ts'

/** This browser's anonymous search user token, the same one every search and event sends. */
export const storeSearchUserToken = (): string => anonymousUserToken(globalThis.localStorage, () => crypto.randomUUID())

/** The tab's session storage, where clicked search results are kept until redeemed, or nothing when it is blocked. */
export const storeClickStorage = (): ClickStorage | undefined => {
  try {
    return globalThis.sessionStorage
  } catch {
    return undefined
  }
}

/** The Algolia application the store searches, or nothing while the store searches App Search. */
export interface StoreAlgolia {
  readonly applicationId: string
  readonly searchKey: string
}

/**
 * Tells Algolia the user redeemed the reward, when they found it with a store search within the hour. `algolia` is read
 * here, so a configuration error is caught with the rest. Does nothing while the store searches App Search, and never
 * throws: a redemption must never fail because of analytics.
 */
export const trackStoreSearchConversion = (
  algolia: () => StoreAlgolia | undefined,
  rewardId: string,
  signedInUserId: string | undefined,
): void => {
  try {
    const application = algolia()
    if (application === undefined) {
      return
    }
    sendSearchConversion(
      {
        ...application,
        user: { userToken: storeSearchUserToken(), authenticatedUserToken: signedInUserId },
        clickStorage: storeClickStorage(),
        now: Date.now(),
        beacon: (url, body) => navigator.sendBeacon(url, body),
      },
      rewardId,
    )
  } catch {
    // Analytics only: the redemption already succeeded.
  }
}
