/** The part of `sessionStorage` the remembered search clicks need. */
export interface ClickStorage {
  /** Returns the stored value, or `null`. */
  getItem: (key: string) => string | null
  /** Stores the value. */
  setItem: (key: string, value: string) => void
}

/** A search result the user clicked: the reward, and the search and index it was found in. */
export interface SearchClick {
  readonly objectID: string
  readonly queryID: string
  readonly index: string
}

/** A remembered click, with when its search was made. */
interface RememberedClick {
  readonly queryID: string
  readonly index: string
  readonly at: number
}

/** Where the clicks are kept, in the app's `SALAD_` namespace. */
const clicksKey = 'SALAD_SEARCH_CLICKS'

/** How long Algolia accepts an event for a search: an hour after the search, for clicks and conversions alike. */
export const searchEventWindowMs = 60 * 60 * 1000

/** Returns the address the browser sends Algolia events to. A beacon has no headers, so the credentials go in it. */
export const insightsEventsUrl = (applicationId: string, searchKey: string): string =>
  `https://insights.algolia.io/1/events?${new URLSearchParams({
    'X-Algolia-Application-Id': applicationId,
    'X-Algolia-API-Key': searchKey,
  }).toString()}`

const isRemembered = (value: unknown): value is RememberedClick =>
  typeof value === 'object' &&
  value !== null &&
  typeof Reflect.get(value, 'queryID') === 'string' &&
  typeof Reflect.get(value, 'index') === 'string' &&
  typeof Reflect.get(value, 'at') === 'number'

/** Reads the remembered clicks that are still in Algolia's window, by reward. Unreadable storage holds none. */
const readClicks = (storage: ClickStorage | undefined, now: number): Map<string, RememberedClick> => {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(clicksKey) ?? '{}')
    if (typeof parsed !== 'object' || parsed === null) {
      return new Map()
    }
    return new Map(
      Object.entries(parsed).filter(
        (entry): entry is [string, RememberedClick] =>
          isRemembered(entry[1]) && now - entry[1].at < searchEventWindowMs,
      ),
    )
  } catch {
    return new Map()
  }
}

const writeClicks = (storage: ClickStorage | undefined, clicks: ReadonlyMap<string, RememberedClick>): void => {
  try {
    storage?.setItem(clicksKey, JSON.stringify(Object.fromEntries(clicks)))
  } catch {
    // Analytics only: without storage, a redemption after this click is not counted as a conversion.
  }
}

/**
 * Remembers a clicked search result, so a redemption of that reward within an hour of its search counts as the search's
 * conversion. `searchedAt` is when the search was made, which Algolia's window counts from.
 */
export const rememberSearchClick = (
  storage: ClickStorage | undefined,
  click: SearchClick,
  searchedAt: number,
): void => {
  const clicks = readClicks(storage, searchedAt)
  clicks.set(click.objectID, { queryID: click.queryID, index: click.index, at: searchedAt })
  writeClicks(storage, clicks)
}

/**
 * Returns the search click that led to the reward, if it was within Algolia's window, and forgets it: a click counts as
 * at most one conversion.
 */
export const takeSearchClick = (
  storage: ClickStorage | undefined,
  objectID: string,
  now: number,
): SearchClick | undefined => {
  const clicks = readClicks(storage, now)
  const click = clicks.get(objectID)
  clicks.delete(objectID)
  writeClicks(storage, clicks)
  return click === undefined ? undefined : { objectID, queryID: click.queryID, index: click.index }
}

/** The users an event is for: the browser's anonymous token, and the signed-in user's ID when there is one. */
export interface EventUser {
  readonly userToken: string
  readonly authenticatedUserToken: string | undefined
}

/** Returns the user fields of an Algolia event, leaving out the signed-in user's ID when no one is signed in. */
export const userFields = ({ userToken, authenticatedUserToken }: EventUser): object => ({
  userToken,
  ...(authenticatedUserToken !== undefined && authenticatedUserToken !== '' && { authenticatedUserToken }),
})

/** Returns the Algolia conversion event for redeeming the reward the search click found. */
const conversionEvent = (click: SearchClick, user: EventUser): object => ({
  eventType: 'conversion',
  eventName: 'Reward Redeemed',
  index: click.index,
  ...userFields(user),
  queryID: click.queryID,
  objectIDs: [click.objectID],
})

/** Where and as whom a conversion is sent. */
export interface ConversionOptions {
  readonly applicationId: string
  readonly searchKey: string
  readonly user: EventUser
  readonly clickStorage: ClickStorage | undefined
  readonly now: number
  /** Sends the event: `navigator.sendBeacon` in the app. */
  readonly beacon: (url: string, body: string) => boolean
}

/**
 * Sends Algolia a conversion for the redeemed reward when a search click led to it within the hour, as a beacon. It
 * never throws: a redemption must never fail because of analytics.
 */
export const sendSearchConversion = (options: ConversionOptions, rewardId: string): void => {
  try {
    const click = takeSearchClick(options.clickStorage, rewardId, options.now)
    if (click === undefined) {
      return
    }
    options.beacon(
      insightsEventsUrl(options.applicationId, options.searchKey),
      JSON.stringify({ events: [conversionEvent(click, options.user)] }),
    )
  } catch {
    // Analytics only: the redemption already succeeded.
  }
}
