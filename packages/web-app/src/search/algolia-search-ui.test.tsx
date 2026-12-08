import { SearchContext, SearchProvider } from '@elastic/react-search-ui'
import { createMemoryHistory } from '@tanstack/react-router'
import type { ContextType } from 'react'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { createNavigation } from '../routing/navigation.ts'
import { createSearchHistory } from '../routing/search-history.ts'
import { createAlgoliaConnector } from './algolia-connector.ts'
import type { SentRequest } from './recording-fetch.ts'
import { recordingFetch } from './recording-fetch.ts'

/** The store's search configuration (App.tsx), without its connector. */
const storeSearch = {
  pathname: '/store/search',
  searchQuery: {
    resultsPerPage: 100,
    facets: {
      tags: { type: 'value', size: 100 },
      platform: { type: 'value', size: 100 },
      price: {
        type: 'range',
        ranges: [
          { from: 0, to: 0.5, name: 'Under $0.50' },
          { from: 0.5, to: 1, name: '$0.50 to $1' },
          { from: 1, to: 5, name: '$1 to $5' },
          { from: 5, to: 10, name: '$5 to $10' },
          { from: 10, name: '$10 & Above' },
        ],
      },
    },
  },
}

const emptyResponse = { hits: [], nbHits: 0, nbPages: 0, page: 0, hitsPerPage: 100 }

/** The store opened on Algolia: the searches and click events it sent, and search-ui's driver. */
interface OpenStore {
  readonly sent: SentRequest[]
  readonly beacons: SentRequest[]
  readonly driver: ContextType<typeof SearchContext>['driver']
}

/** Opens the link as the app does, on Algolia answering every search with the response, and lets the search finish. */
const openStore = async (link: string, response: unknown = emptyResponse): Promise<OpenStore> => {
  Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers()
  onTestFinished(() => {
    vi.useRealTimers()
  })
  const sent: SentRequest[] = []
  const beacons: SentRequest[] = []
  const apiConnector = createAlgoliaConnector({
    applicationId: 'APP',
    searchKey: 'search-key',
    indexName: 'rewards',
    sorts: ['name_asc', 'price_asc', 'price_desc'],
    userToken: 'anonymous-1',
    fetch: recordingFetch(sent, response),
    beacon: (url, body) => {
      beacons.push({ url, body: JSON.parse(body) })
      return true
    },
  })
  const history = createMemoryHistory({ initialEntries: [link] })
  const searchHistory = createSearchHistory(createNavigation(history), history)
  let driver: OpenStore['driver'] | undefined
  act(() => {
    createRoot(document.createElement('div')).render(
      <SearchProvider config={{ ...storeSearch, apiConnector, history: searchHistory }}>
        <SearchContext.Consumer>
          {(context) => {
            ;({ driver } = context)
            return null
          }}
        </SearchContext.Consumer>
      </SearchProvider>,
    )
  })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })
  if (driver === undefined) {
    throw new Error('No search driver')
  }
  return { sent, beacons, driver }
}

/** Opens the link and returns the first search it sent. */
const searchSentFor = async (link: string): Promise<SentRequest> => {
  const { sent } = await openStore(link)
  const [first] = sent
  if (first === undefined) {
    throw new Error('No search was sent')
  }
  return first
}

describe('old store search links on Algolia', () => {
  it('keep the tag filter of the navigation menu links', async () => {
    expect.hasAssertions()
    const { url, body } = await searchSentFor(
      '/store/search?size=n_20_n&filters%5B0%5D%5Bfield%5D=tags&filters%5B0%5D%5Bvalues%5D%5B0%5D=Xbox&filters%5B0%5D%5Btype%5D=all',
    )

    expect(url).toBe('https://APP-dsn.algolia.net/1/indexes/rewards/query')
    expect(body).toMatchObject({
      query: '',
      page: 0,
      hitsPerPage: 100,
      facetFilters: ['tags:Xbox'],
      numericFilters: [],
    })
  })

  it('keep the term, the filters, the price range and the sort', async () => {
    expect.hasAssertions()
    const { url, body } = await searchSentFor(
      '/store/search?q=Minecraft&size=n_20_n' +
        '&filters%5B0%5D%5Bfield%5D=tags&filters%5B0%5D%5Bvalues%5D%5B0%5D=Minecraft&filters%5B0%5D%5Btype%5D=all' +
        '&filters%5B1%5D%5Bfield%5D=price&filters%5B1%5D%5Bvalues%5D%5B0%5D%5Bfrom%5D=n_1_n' +
        '&filters%5B1%5D%5Bvalues%5D%5B0%5D%5Bto%5D=n_5_n&filters%5B1%5D%5Bvalues%5D%5B0%5D%5Bname%5D=%241%20to%20%245' +
        '&filters%5B1%5D%5Btype%5D=all&sort-field=price&sort-direction=desc',
    )

    expect(url).toBe('https://APP-dsn.algolia.net/1/indexes/rewards_price_desc/query')
    expect(body).toMatchObject({
      query: 'Minecraft',
      facetFilters: ['tags:Minecraft'],
      numericFilters: ['price>=1', 'price<5'],
    })
  })
})

describe('a click on an Algolia search result', () => {
  it('is tracked through search-ui as the result page tracks it', async () => {
    expect.hasAssertions()
    const { driver, beacons } = await openStore('/store/search?q=fort', {
      hits: [
        { objectID: 'r1', id: 'r1', name: 'Fortnite' },
        { objectID: 'r2', id: 'r2', name: 'Fortnite Pack' },
      ],
      nbHits: 2,
      nbPages: 1,
      page: 0,
      hitsPerPage: 100,
      queryID: 'q1',
    })

    // What a result's `onClickLink` calls (react-search-ui's Result), before the app opens the reward.
    act(() => {
      driver.getActions().trackClickThrough('r2')
    })

    expect(beacons).toStrictEqual([
      {
        url: 'https://insights.algolia.io/1/events?X-Algolia-Application-Id=APP&X-Algolia-API-Key=search-key',
        body: {
          events: [
            {
              eventType: 'click',
              eventName: 'Reward Clicked',
              index: 'rewards',
              userToken: 'anonymous-1',
              queryID: 'q1',
              objectIDs: ['r2'],
              positions: [2],
            },
          ],
        },
      },
    ])
  })
})
