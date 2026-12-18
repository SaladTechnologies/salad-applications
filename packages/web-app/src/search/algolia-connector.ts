import type {
  APIConnector,
  AutocompleteResponseState,
  FacetConfiguration,
  Filter,
  FilterValue,
  FilterValueRange,
  FilterValueValue,
  QueryConfig,
  RequestState,
  ResponseState,
} from '@elastic/search-ui'
import { helpers } from '@elastic/search-ui'
import type { ClickStorage } from './search-events.ts'
import { insightsEventsUrl, rememberSearchClick, userFields } from './search-events.ts'

/** Where and how the store searches on Algolia. */
export interface AlgoliaSearchOptions {
  /** The Algolia application's ID. */
  readonly applicationId: string
  /** A search-only API key. It is public: it may only search the index and its sort replicas. */
  readonly searchKey: string
  /** The index searched by relevance. A sort searches its replica, `<index>_<field>_<direction>`. */
  readonly indexName: string
  /** The sorts that have a replica, each as `<field>_<direction>`, such as `price_asc`. */
  readonly sorts: readonly string[]
  /** Identifies this browser, anonymously, in the click events Algolia's analytics count. */
  readonly userToken: string
  /** Returns the signed-in user's ID, sent with each event to tie the user's events together, or nothing. */
  readonly authenticatedUserToken?: () => string | undefined
  /** Keeps the clicked results, so a redemption of one within the hour counts as its search's conversion. */
  readonly clickStorage?: ClickStorage | undefined
  /** Returns the time now: `Date.now` unless a test passes its own. */
  readonly now?: () => number
  /** Sends a request: the browser's `fetch` unless a test passes its own. */
  readonly fetch?: typeof fetch
  /** Sends a click event: the browser's `navigator.sendBeacon` unless a test passes its own. */
  readonly beacon?: (url: string, body: string) => boolean
}

/** An Algolia record as a search returns it. */
type Hit = Readonly<Record<string, unknown>>

/** The number of each value of each facet. */
type FacetCounts = Readonly<Record<string, Readonly<Record<string, number>>>>

/** The part of an Algolia search response the connector reads. */
interface SearchResponse {
  readonly hits: readonly Hit[]
  readonly nbHits: number
  readonly nbPages: number
  readonly page: number
  readonly hitsPerPage: number
  readonly queryID?: string
  readonly facets: FacetCounts
}

/** A search whose results the user may click, kept to find a result's index and position. */
interface ClickableSearch {
  readonly index: string
  readonly objectIDs: readonly string[]
  readonly offset: number
  /** When the search was made: Algolia only accepts its events for an hour after. */
  readonly searchedAt: number
}

/** A facet as search-ui reads it. */
interface ResultFacet {
  readonly field: string
  readonly type: 'value' | 'range'
  readonly data: readonly { readonly value: FilterValue; readonly count: number }[]
}

/** The searches kept for click events: enough for the results on screen and a few the user went back to. */
const clickableSearchLimit = 20

/** The values of a facet App Search returned when its configuration gave no size. */
const defaultFacetSize = 10

/** The most values of a facet Algolia returns. A range facet asks for them all, to count each range from them. */
const maxFacetValues = 1000

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isCounts = (value: unknown): value is Readonly<Record<string, number>> =>
  isRecord(value) && Object.values(value).every((count) => typeof count === 'number')

const toFacetCounts = (facets: unknown): FacetCounts =>
  isRecord(facets)
    ? Object.fromEntries(
        Object.entries(facets).filter((entry): entry is [string, Record<string, number>] => isCounts(entry[1])),
      )
    : {}

/** Narrows a response body to a search response, or throws: search-ui then shows its error instead of results. */
const toSearchResponse = (body: unknown): SearchResponse => {
  if (
    !isRecord(body) ||
    !Array.isArray(body['hits']) ||
    !body['hits'].every((hit) => isRecord(hit)) ||
    typeof body['nbHits'] !== 'number' ||
    typeof body['nbPages'] !== 'number' ||
    typeof body['page'] !== 'number' ||
    typeof body['hitsPerPage'] !== 'number'
  ) {
    throw new Error('Algolia returned an unexpected search response')
  }
  const { queryID } = body
  return {
    hits: body['hits'],
    nbHits: body['nbHits'],
    nbPages: body['nbPages'],
    page: body['page'],
    hitsPerPage: body['hitsPerPage'],
    facets: toFacetCounts(body['facets']),
    ...(typeof queryID === 'string' && { queryID }),
  }
}

const textOf = (value: FilterValueValue): string => (Array.isArray(value) ? value.join(',') : String(value))

/** Returns a facet filter, escaping a value that would otherwise read as a negation. */
const facetFilter = (field: string, value: FilterValueValue): string => {
  const text = textOf(value)
  return `${field}:${text.startsWith('-') ? `\\${text}` : text}`
}

/** Returns the numeric filters that keep a range: `from` included and `to` excluded, as App Search ranges are. */
const rangeFilters = (field: string, { from, to }: FilterValueRange): string[] => [
  ...(from === undefined ? [] : [`${field}>=${textOf(from)}`]),
  ...(to === undefined ? [] : [`${field}<${textOf(to)}`]),
]

/** The filters of an Algolia search: facet filters (a nested array is an OR) and numeric filters, all ANDed. */
interface AlgoliaFilters {
  readonly facetFilters: (string | string[])[]
  readonly numericFilters: string[]
}

/** Splits a filter's values into ranges and plain values. */
const splitValues = (values: readonly FilterValue[]): { ranges: FilterValueRange[]; plain: FilterValueValue[] } => {
  const ranges: FilterValueRange[] = []
  const plain: FilterValueValue[] = []
  for (const value of values) {
    if (helpers.isFilterValueRange(value)) {
      ranges.push(value)
    } else {
      plain.push(value)
    }
  }
  return { ranges, plain }
}

/** Adds one search-ui filter to the Algolia filters. */
const addFilter = ({ facetFilters, numericFilters }: AlgoliaFilters, { field, type, values }: Filter): void => {
  const { ranges, plain } = splitValues(values)
  switch (type) {
    case 'all': {
      facetFilters.push(...plain.map((value) => facetFilter(field, value)))
      numericFilters.push(...ranges.flatMap((range) => rangeFilters(field, range)))
      break
    }
    case 'any': {
      if (plain.length > 0) {
        facetFilters.push(plain.map((value) => facetFilter(field, value)))
      }
      // Algolia's numeric filters cannot OR two ranges, each of two bounds. The store offers one range at a time.
      if (ranges.length > 1) {
        throw new Error(`Cannot search for any of ${String(ranges.length)} ranges of ${field}`)
      }
      numericFilters.push(...ranges.flatMap((range) => rangeFilters(field, range)))
      break
    }
    case 'none': {
      if (ranges.length > 0) {
        throw new Error(`Cannot exclude a range of ${field}`)
      }
      facetFilters.push(...plain.map((value) => `${field}:-${textOf(value)}`))
      break
    }
  }
}

/** Translates search-ui's filters to Algolia's. */
const toAlgoliaFilters = (filters: readonly Filter[]): AlgoliaFilters => {
  const algoliaFilters: AlgoliaFilters = { facetFilters: [], numericFilters: [] }
  for (const filter of filters) {
    addFilter(algoliaFilters, filter)
  }
  return algoliaFilters
}

/**
 * Returns the record's fields as search-ui results hold them: `{ raw }`, with App Search's text for a boolean, and the
 * record's ID in `_meta.id`, where search-ui's click tracking finds the clicked result.
 */
const toResult = (hit: Hit): Record<string, unknown> => ({
  ...Object.fromEntries(
    Object.entries(hit)
      .filter(([field]) => !field.startsWith('_') && field !== 'objectID')
      .map(([field, value]) => [field, { raw: typeof value === 'boolean' ? String(value) : value }]),
  ),
  _meta: { id: hit['objectID'] },
})

/** Returns a value facet as App Search did: its most frequent values first, at most `size` of them. */
const valueFacet = (field: string, counts: Readonly<Record<string, number>>, size: number): ResultFacet => ({
  field,
  type: 'value',
  data: Object.entries(counts)
    .toSorted(([a, aCount], [b, bCount]) => bCount - aCount || a.localeCompare(b))
    .slice(0, size)
    .map(([value, count]) => ({ value, count })),
})

const inRange = (value: number, { from, to }: FilterValueRange): boolean =>
  (from === undefined || value >= Number(from)) && (to === undefined || value < Number(to))

/** Returns a range facet as App Search did: each configured range with the number of results in it. */
const rangeFacet = (
  field: string,
  counts: Readonly<Record<string, number>>,
  ranges: readonly FilterValueRange[],
): ResultFacet => ({
  field,
  type: 'range',
  data: ranges.map((range) => ({
    value: range,
    count: Object.entries(counts)
      .filter(([value]) => inRange(Number(value), range))
      .reduce((sum, [, count]) => sum + count, 0),
  })),
})

/** Returns the facets search-ui asked for, keyed by field, each as a one-element array as App Search's were. */
const toFacets = (
  config: Readonly<Record<string, FacetConfiguration>>,
  counts: FacetCounts,
): Record<string, ResultFacet[]> =>
  Object.fromEntries(
    Object.entries(config).map(([field, { type, size, ranges }]) => {
      const fieldCounts = counts[field] ?? {}
      const facet =
        type === 'range' && ranges !== undefined
          ? rangeFacet(field, fieldCounts, ranges)
          : valueFacet(field, fieldCounts, size ?? defaultFacetSize)
      return [field, [facet]]
    }),
  )

/** Returns how many values of each facet to ask Algolia for: all of them when a range facet counts from them. */
const facetValuesToAsk = (config: Readonly<Record<string, FacetConfiguration>>): number => {
  const facets = Object.values(config)
  return facets.some(({ type }) => type === 'range')
    ? maxFacetValues
    : Math.max(defaultFacetSize, ...facets.map(({ size }) => size ?? defaultFacetSize))
}

/** Returns search-ui's response state for an Algolia response to a search for the query. */
const toResponseState = (
  query: string,
  facetConfig: Readonly<Record<string, FacetConfiguration>>,
  result: SearchResponse,
): ResponseState => {
  const offset = result.page * result.hitsPerPage
  return {
    requestId: result.queryID ?? '',
    facets: toFacets(facetConfig, result.facets),
    resultSearchTerm: query,
    totalPages: result.nbPages,
    totalResults: result.nbHits,
    pagingStart: result.nbHits === 0 ? 0 : offset + 1,
    pagingEnd: Math.min(offset + result.hitsPerPage, result.nbHits),
    wasSearched: true,
    results: result.hits.map((hit) => toResult(hit)),
    rawResponse: result,
  }
}

/** Keeps the search for its click events, dropping the oldest beyond the limit. */
const remember = (searches: Map<string, ClickableSearch>, queryID: string, search: ClickableSearch): void => {
  searches.set(queryID, search)
  for (const old of searches.keys()) {
    if (searches.size <= clickableSearchLimit) {
      break
    }
    searches.delete(old)
  }
}

/** The click search-ui reports: the clicked result's ID and the search it came from. */
interface Click {
  readonly documentId?: unknown
  readonly requestId?: unknown
}

/** A click on a result of a search the connector made: the reward, its search, and its position in the results. */
interface KnownClick {
  readonly objectID: string
  readonly queryID: string
  readonly index: string
  readonly position: number
  readonly searchedAt: number
}

/** Returns the clicked result, or nothing when the click's search is not one the connector made. */
const knownClick = (
  searches: ReadonlyMap<string, ClickableSearch>,
  { documentId, requestId }: Click,
): KnownClick | undefined => {
  if (typeof requestId !== 'string' || typeof documentId !== 'string') {
    return undefined
  }
  const search = searches.get(requestId)
  const position = search?.objectIDs.indexOf(documentId) ?? -1
  if (search === undefined || position === -1) {
    return undefined
  }
  return {
    objectID: documentId,
    queryID: requestId,
    index: search.index,
    position: search.offset + position + 1,
    searchedAt: search.searchedAt,
  }
}

/** Returns the Algolia click event for the clicked result. */
const clickEvent = (click: KnownClick, options: AlgoliaSearchOptions): object => ({
  eventType: 'click',
  eventName: 'Reward Clicked',
  index: click.index,
  ...userFields({ userToken: options.userToken, authenticatedUserToken: options.authenticatedUserToken?.() }),
  queryID: click.queryID,
  objectIDs: [click.objectID],
  positions: [click.position],
})

/** What a connector's searches and clicks share. */
interface Connection {
  readonly options: AlgoliaSearchOptions
  readonly send: typeof fetch
  readonly beacon: (url: string, body: string) => boolean
  readonly credentials: Readonly<Record<string, string>>
  readonly searches: Map<string, ClickableSearch>
}

/** Returns the index of the sort: its replica, or the index itself for relevance or a sort without one. */
const indexOf = ({ indexName, sorts }: AlgoliaSearchOptions, field?: string, direction?: string): string => {
  const sort = `${field ?? ''}_${direction ?? ''}`
  return sorts.includes(sort) ? `${indexName}_${sort}` : indexName
}

/** Searches Algolia for search-ui's request. The query configuration's paging and sort win over the state's. */
const search = async (
  { options, send, credentials, searches }: Connection,
  state: RequestState,
  queryConfig: QueryConfig,
): Promise<ResponseState> => {
  const index = indexOf(
    options,
    queryConfig.sortField ?? state.sortField,
    queryConfig.sortDirection ?? state.sortDirection,
  )
  const facetConfig = queryConfig.facets ?? {}
  const query = state.searchTerm ?? ''
  const url = `https://${options.applicationId}-dsn.algolia.net/1/indexes/${encodeURIComponent(index)}/query`
  const response = await send(url, {
    method: 'POST',
    headers: credentials,
    body: JSON.stringify({
      query,
      page: (queryConfig.current ?? state.current ?? 1) - 1,
      hitsPerPage: queryConfig.resultsPerPage ?? state.resultsPerPage ?? 20,
      facets: Object.keys(facetConfig),
      maxValuesPerFacet: facetValuesToAsk(facetConfig),
      ...toAlgoliaFilters(state.filters ?? []),
      clickAnalytics: true,
      userToken: options.userToken,
    }),
  })
  if (!response.ok) {
    throw new Error(`Algolia search failed with status ${String(response.status)}`)
  }
  const body: unknown = await response.json()
  const result = toSearchResponse(body)
  if (result.queryID !== undefined) {
    const objectIDs = result.hits.map((hit) => hit['objectID']).filter((id) => typeof id === 'string')
    remember(searches, result.queryID, {
      index,
      objectIDs,
      offset: result.page * result.hitsPerPage,
      searchedAt: (options.now ?? Date.now)(),
    })
  }
  return toResponseState(query, facetConfig, result)
}

/**
 * Sends a click event, for Algolia's click analytics, as a beacon: a click opens the reward, and a beacon is still sent
 * after the page moves on. A beacon has no headers, so the credentials go in the URL, as Algolia's own insights library
 * sends them. It also remembers the click, so redeeming the reward counts as the search's conversion. A failed event
 * never stops the click.
 */
const trackClick = ({ options, beacon, searches }: Connection, click: Click): void => {
  const clicked = knownClick(searches, click)
  if (clicked === undefined) {
    return
  }
  try {
    rememberSearchClick(options.clickStorage, clicked, clicked.searchedAt)
    beacon(
      insightsEventsUrl(options.applicationId, options.searchKey),
      JSON.stringify({ events: [clickEvent(clicked, options)] }),
    )
  } catch {
    // Analytics only: the user is already on their way to the reward.
  }
}

/**
 * Creates the search-ui connector that searches Algolia. Search-ui keeps the URL, filters, sorts and paging; this
 * translates its requests and Algolia's responses to and from the shapes the App Search connector used, so the store's
 * pages and old links work unchanged.
 */
export const createAlgoliaConnector = (options: AlgoliaSearchOptions): APIConnector => {
  const connection: Connection = {
    options,
    send: options.fetch ?? fetch,
    beacon: options.beacon ?? ((url, body) => navigator.sendBeacon(url, body)),
    credentials: { 'x-algolia-application-id': options.applicationId, 'x-algolia-api-key': options.searchKey },
    searches: new Map(),
  }
  return {
    // oxlint-disable-next-line eslint/require-await, typescript/require-await -- it returns the search's promise
    onSearch: async (state, queryConfig) => search(connection, state, queryConfig),
    onResultClick: (click: Click) => {
      trackClick(connection, click)
    },
    // The store has no autocomplete.
    // oxlint-disable-next-line eslint/require-await, typescript/require-await -- a connector returns a promise
    onAutocomplete: async (): Promise<AutocompleteResponseState> => ({
      autocompletedResults: [],
      autocompletedResultsRequestId: '',
      autocompletedSuggestions: {},
      autocompletedSuggestionsRequestId: '',
    }),
    onAutocompleteResultClick: (): void => {
      // The store has no autocomplete, so it has no autocomplete clicks.
    },
  }
}
