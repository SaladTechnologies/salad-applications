import { SearchProvider } from '@elastic/react-search-ui'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { searchDebounceMs } from './RewardSearchBar.tsx'
import { RewardSearchBarContainer } from './RewardSearchBarContainer.tsx'

/** Renders the storefront search bar on a search connector that records each search's term, and returns its input. */
const renderBar = (): { input: HTMLInputElement; terms: string[] } => {
  const terms: string[] = []
  const apiConnector = {
    onSearch: (state: { searchTerm?: string }) => {
      terms.push(state.searchTerm ?? '')
      return Promise.resolve({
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
      })
    },
    onAutocomplete: () =>
      Promise.resolve({
        autocompletedResults: [],
        autocompletedResultsRequestId: '',
        autocompletedSuggestions: {},
        autocompletedSuggestionsRequestId: '',
      }),
    onResultClick: () => undefined,
    onAutocompleteResultClick: () => undefined,
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => {
    root.render(
      <SearchProvider config={{ apiConnector, trackUrlState: false }}>
        <RewardSearchBarContainer />
      </SearchProvider>,
    )
  })
  const input = container.querySelector('input')
  if (input === null) throw new Error('No input')
  return { input, terms }
}

/** Types the text into the input, as one change event. */
const type = (input: HTMLInputElement, text: string) => {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, text)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

/** Runs the driver's 0 ms request timer, which sends a search that has been started. */
const flush = () => {
  act(() => vi.advanceTimersByTime(0))
}

describe('RewardSearchBar', () => {
  beforeEach(() => {
    Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true)
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('searches once, for the whole word, when typing pauses', () => {
    const { input, terms } = renderBar()

    for (const text of ['f', 'fo', 'for', 'fort']) {
      type(input, text)
      act(() => vi.advanceTimersByTime(searchDebounceMs / 2))
    }
    flush()
    expect(terms).toEqual([])
    expect(input.value).toBe('fort')

    act(() => vi.advanceTimersByTime(searchDebounceMs))
    flush()
    expect(terms).toEqual(['fort'])
  })

  it('searches at once on Enter, and not again when the pause ends', () => {
    const { input, terms } = renderBar()

    type(input, 'fort')
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    flush()
    expect(terms).toEqual(['fort'])

    act(() => vi.advanceTimersByTime(searchDebounceMs))
    flush()
    expect(terms).toEqual(['fort'])
  })

  it('searches at once when the text is cleared, dropping the waiting search', () => {
    const { input, terms } = renderBar()

    type(input, 'fort')
    type(input, '')
    flush()
    expect(terms).toEqual([''])

    act(() => vi.advanceTimersByTime(searchDebounceMs))
    flush()
    expect(terms).toEqual([''])
  })
})
