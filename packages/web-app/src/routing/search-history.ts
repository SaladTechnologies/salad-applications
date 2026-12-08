import type { RouterHistory } from '@tanstack/react-router'
import type { Navigation } from './navigation.ts'

/** A place search-ui navigates to: a path and a query string with its `?`. */
interface SearchPath {
  /** The path. */
  pathname: string
  /** The query string with its `?`. */
  search: string
}

/** The part of a history v4 object that Elastic search-ui's URLManager uses. */
export interface SearchHistory {
  /** Where the app is now. */
  readonly location: { readonly search: string }
  /** Goes to the place, adding a history entry. */
  push: (to: SearchPath) => void
  /** Goes to the place, replacing the current history entry. */
  replace: (to: SearchPath) => void
  /**
   * Calls the listener after each navigation that changes the search: one to a page with the search box or results
   * whose query string differs from the search's. Returns a function that stops that.
   */
  listen: (listener: (location: { readonly search: string }) => void) => () => void
}

/** The pages that show the search box or its results. search-ui hears no navigation to any other page. */
const searchPages = new Set(['/store', '/store/search'])

/** Returns the path without a trailing slash. */
const pageOf = (pathname: string): string => pathname.replace(/(?<=.)\/$/u, '')

/** Returns whether the path is one of the {@link searchPages}, ignoring a trailing slash. */
const isSearchPage = (pathname: string): boolean => searchPages.has(pageOf(pathname))

/** Returns the query string to put in the URL: none for an empty one (`?`), as history v4 left it out. */
const queryOf = (search: string): string => (search === '?' ? '' : search)

/**
 * Creates the history search-ui reads and writes the search's query string through. Its pushes go through the app's
 * {@link Navigation}, so a repeated push adds no history entry.
 *
 * Search-ui searches after every navigation it hears, so it hears only those that change the search. Leaving the store
 * keeps the search as it was, and coming back to the same search, or to the store with no search, sends none. A push
 * made after the user has left the store, by a search that was still running, is dropped, so it can't pull them back.
 */
export const createSearchHistory = (navigation: Navigation, history: RouterHistory): SearchHistory => {
  // The query string of the search search-ui has: the one it read, pushed, or last heard.
  let searched = queryOf(history.location.search)
  // Whether search-ui is navigating, which it needn't hear: the history notifies its listeners during the navigation.
  // That holds while no navigation blocker is registered; one makes the push async, so search-ui would hear its own
  // navigation, which its URLManager ignores anyway.
  let navigating = false

  /** Navigates to the search's place, unless the user has left the store. */
  const navigate = (go: (path: string) => void, { pathname, search }: SearchPath): void => {
    searched = queryOf(search)
    if (!isSearchPage(history.location.pathname)) {
      return
    }
    navigating = true
    try {
      go(pathname + searched)
    } finally {
      navigating = false
    }
  }

  return {
    get location(): { readonly search: string } {
      return { search: history.location.search }
    },
    push: (to) => {
      navigate(navigation.push, to)
    },
    replace: (to) => {
      navigate(navigation.replace, to)
    },
    listen: (listener) => {
      searched = queryOf(history.location.search)
      // The page before this navigation.
      let from = pageOf(history.location.pathname)
      return history.subscribe(({ location }) => {
        const search = queryOf(location.search)
        const to = pageOf(location.pathname)
        // A move between the store and its results is heard even with the same query string: the results page's Back
        // starts a search that only hearing the move stops from pushing the user back to the results.
        const betweenSearchPages = isSearchPage(from) && from !== to
        from = to
        if (navigating || !isSearchPage(location.pathname) || (search === searched && !betweenSearchPages)) {
          return
        }
        searched = search
        listener({ search: location.search })
      })
    },
  }
}
