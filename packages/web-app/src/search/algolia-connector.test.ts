import type { APIConnector, QueryConfig } from '@elastic/search-ui'
import { describe, expect, it, vi } from 'vitest'
import type { AlgoliaSearchOptions } from './algolia-connector.ts'
import { createAlgoliaConnector } from './algolia-connector.ts'
import type { SentRequest } from './recording-fetch.ts'
import { recordingFetch } from './recording-fetch.ts'
import type { ClickStorage } from './search-events.ts'
import { takeSearchClick } from './search-events.ts'

/** The store's query configuration (App.tsx): 100 per page, tags and platform values, and the 5 price ranges. */
const storeQuery: QueryConfig = {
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
}

/** A storage that keeps its values in a map, as `sessionStorage` does. */
const memoryStorage = (): ClickStorage => {
  const values = new Map<string, string>()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
  }
}

const emptyResponse = { hits: [], nbHits: 0, nbPages: 0, page: 0, hitsPerPage: 100 }

/** A connector whose requests are recorded in `sent` and each answered with the response. */
const connectorAnswering = (
  response: unknown,
  status = 200,
  options: Partial<AlgoliaSearchOptions> = {},
): { connector: APIConnector; sent: SentRequest[]; beacons: SentRequest[] } => {
  const sent: SentRequest[] = []
  const beacons: SentRequest[] = []
  const connector = createAlgoliaConnector({
    applicationId: 'APP',
    searchKey: 'search-key',
    indexName: 'rewards',
    sorts: ['name_asc', 'price_asc', 'price_desc'],
    userToken: 'anonymous-1',
    fetch: recordingFetch(sent, response, status),
    beacon: (url, body) => {
      beacons.push({ url, body: JSON.parse(body) })
      return true
    },
    ...options,
  })
  return { connector, sent, beacons }
}

describe('the Algolia connector', () => {
  it('searches the index with the store query, its filters and paging', async () => {
    expect.hasAssertions()
    const { connector, sent } = connectorAnswering(emptyResponse)

    await connector.onSearch(
      {
        searchTerm: 'fort',
        current: 2,
        resultsPerPage: 20,
        filters: [
          { field: 'tags', type: 'all', values: ['Xbox', 'Games'] },
          { field: 'platform', type: 'all', values: ['Steam'] },
          { field: 'price', type: 'all', values: [{ from: 1, to: 5, name: '$1 to $5' }] },
        ],
      },
      storeQuery,
    )

    expect(sent).toStrictEqual([
      {
        url: 'https://APP-dsn.algolia.net/1/indexes/rewards/query',
        body: {
          query: 'fort',
          page: 1,
          hitsPerPage: 100,
          facets: ['tags', 'platform', 'price'],
          maxValuesPerFacet: 1000,
          facetFilters: ['tags:Xbox', 'tags:Games', 'platform:Steam'],
          numericFilters: ['price>=1', 'price<5'],
          clickAnalytics: true,
          userToken: 'anonymous-1',
        },
      },
    ])
  })

  it.each([
    ['name', 'asc', 'rewards_name_asc'],
    ['price', 'asc', 'rewards_price_asc'],
    ['price', 'desc', 'rewards_price_desc'],
    ['', '', 'rewards'],
    ['name', 'desc', 'rewards'],
  ] as const)('searches the index of the sort %s %s: %s', async (sortField, sortDirection, index) => {
    expect.hasAssertions()
    const { connector, sent } = connectorAnswering(emptyResponse)

    await connector.onSearch({ sortField, sortDirection }, storeQuery)

    expect(sent[0]?.url).toBe(`https://APP-dsn.algolia.net/1/indexes/${index}/query`)
  })

  it('translates any-of, none-of and negative-looking values', async () => {
    expect.hasAssertions()
    const { connector, sent } = connectorAnswering(emptyResponse)

    await connector.onSearch(
      {
        filters: [
          { field: 'tags', type: 'any', values: ['Xbox', '-sale'] },
          { field: 'platform', type: 'none', values: ['Epic'] },
        ],
      },
      { facets: {} },
    )

    expect(sent[0]?.body).toMatchObject({
      facetFilters: [['tags:Xbox', String.raw`tags:\-sale`], 'platform:-Epic'],
      numericFilters: [],
      maxValuesPerFacet: 10,
    })
  })

  it('returns results, facets and totals in the shape the store reads', async () => {
    expect.hasAssertions()
    const { connector } = connectorAnswering({
      hits: [
        {
          objectID: 'r1',
          id: 'r1',
          name: 'Fortnite',
          price: 4.99,
          in_stock: true,
          tags: ['games'],
          _highlightResult: {},
        },
      ],
      nbHits: 101,
      nbPages: 2,
      page: 1,
      hitsPerPage: 100,
      queryID: 'q1',
      facets: {
        tags: { games: 3, xbox: 9, steam: 9 },
        price: { '0.25': 2, '0.5': 1, '4.99': 4, '10': 5 },
      },
    })

    const response = await connector.onSearch({ searchTerm: 'fort' }, storeQuery)

    expect(response).toMatchObject({
      requestId: 'q1',
      resultSearchTerm: 'fort',
      totalResults: 101,
      totalPages: 2,
      pagingStart: 101,
      pagingEnd: 101,
      results: [
        {
          id: { raw: 'r1' },
          name: { raw: 'Fortnite' },
          price: { raw: 4.99 },
          in_stock: { raw: 'true' },
          tags: { raw: ['games'] },
          _meta: { id: 'r1' },
        },
      ],
      facets: {
        tags: [
          {
            field: 'tags',
            type: 'value',
            data: [
              { value: 'steam', count: 9 },
              { value: 'xbox', count: 9 },
              { value: 'games', count: 3 },
            ],
          },
        ],
        platform: [{ field: 'platform', type: 'value', data: [] }],
        price: [
          {
            field: 'price',
            type: 'range',
            data: [
              { value: { from: 0, to: 0.5, name: 'Under $0.50' }, count: 2 },
              { value: { from: 0.5, to: 1, name: '$0.50 to $1' }, count: 1 },
              { value: { from: 1, to: 5, name: '$1 to $5' }, count: 4 },
              { value: { from: 5, to: 10, name: '$5 to $10' }, count: 0 },
              { value: { from: 10, name: '$10 & Above' }, count: 5 },
            ],
          },
        ],
      },
    })
    expect(response.results[0]).not.toHaveProperty('_highlightResult')
    expect(response.results[0]).not.toHaveProperty('objectID')
  })

  it('fails the search when Algolia does', async () => {
    expect.hasAssertions()
    const { connector } = connectorAnswering({ message: 'Invalid API key' }, 403)

    await expect(connector.onSearch({}, storeQuery)).rejects.toThrow('Algolia search failed with status 403')
  })

  it('sends a click event with the result position in the searched replica', async () => {
    expect.hasAssertions()
    const { connector, beacons } = connectorAnswering({
      hits: [{ objectID: 'r1' }, { objectID: 'r2' }],
      nbHits: 102,
      nbPages: 2,
      page: 1,
      hitsPerPage: 100,
      queryID: 'q1',
    })
    await connector.onSearch({ sortField: 'price', sortDirection: 'asc' }, storeQuery)

    connector.onResultClick({ query: '', documentId: 'r2', requestId: 'q1', tags: [] })

    expect(beacons).toStrictEqual([
      {
        url: 'https://insights.algolia.io/1/events?X-Algolia-Application-Id=APP&X-Algolia-API-Key=search-key',
        body: {
          events: [
            {
              eventType: 'click',
              eventName: 'Reward Clicked',
              index: 'rewards_price_asc',
              userToken: 'anonymous-1',
              queryID: 'q1',
              objectIDs: ['r2'],
              positions: [102],
            },
          ],
        },
      },
    ])
  })

  it('sends the signed-in user with a click, and keeps the click for a redemption of its reward', async () => {
    expect.hasAssertions()
    const clickStorage = memoryStorage()
    const { connector, beacons } = connectorAnswering(
      { hits: [{ objectID: 'r1' }], nbHits: 1, nbPages: 1, page: 0, hitsPerPage: 100, queryID: 'q1' },
      200,
      { authenticatedUserToken: () => 'user-1', clickStorage, now: () => 1000 },
    )
    await connector.onSearch({}, storeQuery)

    connector.onResultClick({ query: '', documentId: 'r1', requestId: 'q1', tags: [] })

    expect(beacons[0]?.body).toMatchObject({ events: [{ userToken: 'anonymous-1', authenticatedUserToken: 'user-1' }] })
    expect(takeSearchClick(clickStorage, 'r1', 2000)).toStrictEqual({ objectID: 'r1', queryID: 'q1', index: 'rewards' })
  })

  it('counts the hour for a conversion from the search, not the click', async () => {
    expect.hasAssertions()
    const clickStorage = memoryStorage()
    const { connector } = connectorAnswering(
      { hits: [{ objectID: 'r1' }], nbHits: 1, nbPages: 1, page: 0, hitsPerPage: 100, queryID: 'q1' },
      200,
      // The search is at 0 and the click 50 minutes later.
      {
        clickStorage,
        now: vi
          .fn<() => number>()
          .mockReturnValueOnce(0)
          .mockReturnValue(50 * 60 * 1000),
      },
    )
    await connector.onSearch({}, storeQuery)

    connector.onResultClick({ query: '', documentId: 'r1', requestId: 'q1', tags: [] })

    expect(takeSearchClick(clickStorage, 'r1', 61 * 60 * 1000)).toBeUndefined()
  })

  it('sends no click event for a result of a search it does not know', () => {
    expect.hasAssertions()
    const { connector, beacons } = connectorAnswering(emptyResponse)

    connector.onResultClick({ query: '', documentId: 'r1', requestId: 'unknown', tags: [] })

    expect(beacons).toStrictEqual([])
  })
})
