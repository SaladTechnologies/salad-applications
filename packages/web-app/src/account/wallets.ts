import { useLoadOnOpen } from './load-on-open.ts'

/** The query key of the payout destination load. */
const coinbaseEmailQueryKey = ['account', 'coinbase-email'] as const

/**
 * Runs `loadEmail` (the saved Coinbase email and whether Coinbase cash-out is available) each time the desktop account
 * summary opens, as its email section did. It stays in its store, which the section and redemption read, and the load
 * handles its own errors.
 */
export const usePayoutDestinationLoads = (loadEmail: () => Promise<unknown>): void => {
  useLoadOnOpen(coinbaseEmailQueryKey, loadEmail)
}
