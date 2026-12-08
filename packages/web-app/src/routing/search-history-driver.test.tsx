import { SearchContext, SearchProvider } from '@elastic/react-search-ui'
import { createMemoryHistory } from '@tanstack/react-router'
import type { ComponentProps, ContextType } from 'react'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { createNavigation } from './navigation.ts'
import { createSearchHistory } from './search-history.ts'

/** What search-ui calls to search. */
type Connector = NonNullable<ComponentProps<typeof SearchProvider>['config']['apiConnector']>

/** A connector that finds nothing and records each search's term in `terms`. */
const recordingConnector = (terms: string[]): Connector => ({
  // oxlint-disable-next-line eslint/require-await, typescript/require-await -- a connector returns a promise; this one answers at once
  onSearch: async (state) => {
    terms.push(state.searchTerm ?? '')
    return {
      results: [],
      totalResults: 0,
      totalPages: 0,
      facets: {},
      requestId: '',
      resultSearchTerm: state.searchTerm ?? '',
      pagingStart: 0,
      pagingEnd: 0,
      wasSearched: true,
      rawResponse: null,
    }
  },
  // oxlint-disable-next-line eslint/require-await, typescript/require-await -- a connector returns a promise; this one answers at once
  onAutocomplete: async () => ({
    autocompletedResults: [],
    autocompletedResultsRequestId: '',
    autocompletedSuggestions: {},
    autocompletedSuggestionsRequestId: '',
  }),
  onResultClick: vi.fn<Connector['onResultClick']>(),
  onAutocompleteResultClick: vi.fn<Connector['onAutocompleteResultClick']>(),
})

/** Navigates, then runs the timers, so a search the navigation starts is sent before the next one. */
const settle = (navigate: () => void): void => {
  act(() => {
    navigate()
    vi.advanceTimersByTime(1000)
  })
}

/** What a test drives: the app's navigation and history, search-ui's driver, and the terms searched. */
interface Search {
  navigation: ReturnType<typeof createNavigation>
  history: ReturnType<typeof createMemoryHistory>
  driver: ContextType<typeof SearchContext>['driver']
  terms: string[]
}

/** Starts search-ui as the app does, on a memory history at the path, with fake timers until the test ends. */
const startSearch = (path: string): Search => {
  Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers()
  onTestFinished(() => {
    vi.useRealTimers()
  })
  const terms: string[] = []
  const history = createMemoryHistory({ initialEntries: [path] })
  const navigation = createNavigation(history)
  const searchHistory = createSearchHistory(navigation, history)
  let driver: Search['driver'] | undefined
  act(() => {
    createRoot(document.createElement('div')).render(
      <SearchProvider
        config={{ apiConnector: recordingConnector(terms), history: searchHistory, pathname: '/store/search' }}
      >
        <SearchContext.Consumer>
          {(context) => {
            ;({ driver } = context)
            return null
          }}
        </SearchContext.Consumer>
      </SearchProvider>,
    )
  })
  if (driver === undefined) {
    throw new Error('No search driver')
  }
  return { navigation, history, driver, terms }
}

describe('search-ui on the search history', () => {
  it('searches only when a navigation changes the search', () => {
    const { navigation, history, terms } = startSearch('/earn/demand')
    const go = (path: string): void => {
      settle(() => {
        navigation.push(path)
      })
    }
    const back = (): void => {
      settle(() => {
        history.back()
      })
    }

    go('/earn/dedicated-nodes')
    go('/earn/demand')
    go('/store')
    expect(terms).toStrictEqual([])

    go('/store/search?q=fort')
    expect(terms).toStrictEqual(['fort'])

    go('/earn')
    go('/account/summary')
    back()
    back()
    expect(terms).toStrictEqual(['fort'])

    go('/store')
    expect(terms).toStrictEqual(['fort', ''])
  })

  it('stays on the store after the results page Back button clears the filters and leaves', async () => {
    expect.hasAssertions()
    const { navigation, history, driver } = startSearch('/store/search')

    act(() => {
      driver.getActions().clearFilters()
      navigation.push('/store')
    })
    // Lets a search's result arrive and its URL push come due, as a search the navigation didn't stop would.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })

    expect(history.location.href).toBe('/store')
  })

  it('stays on the page the user went to while a search was running', async () => {
    expect.hasAssertions()
    const { navigation, history, driver } = startSearch('/store')

    act(() => {
      driver.getActions().setSearchTerm('fort')
      navigation.push('/earn')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })

    expect(history.location.href).toBe('/earn')
  })

  it('goes to the results when a search on the store starts', async () => {
    expect.hasAssertions()
    const { history, driver } = startSearch('/store')

    act(() => {
      driver.getActions().setSearchTerm('fort')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })

    expect(history.location.pathname).toBe('/store/search')
  })
})
