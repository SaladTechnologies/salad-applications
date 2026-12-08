/** The part of `localStorage` the user token needs. */
export interface TokenStorage {
  /** Returns the stored value, or `null`. */
  getItem: (key: string) => string | null
  /** Stores the value. */
  setItem: (key: string, value: string) => void
}

/** Where the token is kept, in the app's `SALAD_` namespace. */
const tokenKey = 'SALAD_SEARCH_USER_TOKEN'

/**
 * Returns this browser's anonymous search user token, creating and keeping one the first time. It names no one: it only
 * lets Algolia's analytics tell one visitor's searches and clicks from another's. Without storage, as in a private
 * window that blocks it, each page load gets a new token.
 */
export const anonymousUserToken = (storage: TokenStorage | undefined, newId: () => string): string => {
  try {
    const stored = storage?.getItem(tokenKey)
    if (stored !== undefined && stored !== null && stored !== '') {
      return stored
    }
  } catch {
    // Storage that throws is storage we can't use; a new token follows.
  }
  const token = `anonymous-${newId()}`
  try {
    storage?.setItem(tokenKey, token)
  } catch {
    // The token still works for this page load.
  }
  return token
}
