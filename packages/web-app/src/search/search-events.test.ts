import { describe, expect, it } from 'vitest'
import type { ClickStorage, ConversionOptions } from './search-events.ts'
import { rememberSearchClick, searchEventWindowMs, sendSearchConversion, takeSearchClick } from './search-events.ts'

/** A storage that keeps its values in a map, as `sessionStorage` does. */
const memoryStorage = (): ClickStorage & { values: Map<string, string> } => {
  const values = new Map<string, string>()
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
  }
}

/** A storage that throws on every call, as a blocked one does. */
const throwingStorage: ClickStorage = {
  getItem: () => {
    throw new Error('blocked')
  },
  setItem: () => {
    throw new Error('blocked')
  },
}

const click = { objectID: 'r1', queryID: 'q1', index: 'rewards_price_asc' }

/** Returns conversion options that record each beacon, at the time given. */
const conversionOptions = (
  clickStorage: ClickStorage | undefined,
  now: number,
  authenticatedUserToken?: string,
): { options: ConversionOptions; beacons: { url: string; body: unknown }[] } => {
  const beacons: { url: string; body: unknown }[] = []
  return {
    beacons,
    options: {
      applicationId: 'APP',
      searchKey: 'search-key',
      user: { userToken: 'anonymous-1', authenticatedUserToken },
      clickStorage,
      now,
      beacon: (url, body) => {
        beacons.push({ url, body: JSON.parse(body) })
        return true
      },
    },
  }
}

describe('search clicks', () => {
  it('returns a remembered click once', () => {
    const storage = memoryStorage()
    rememberSearchClick(storage, click, 1000)

    expect([takeSearchClick(storage, 'r1', 2000), takeSearchClick(storage, 'r1', 2000)]).toStrictEqual([
      click,
      undefined,
    ])
  })

  it('forgets a click once Algolia would no longer accept an event for its search', () => {
    const storage = memoryStorage()
    rememberSearchClick(storage, click, 1000)

    expect(takeSearchClick(storage, 'r1', 1000 + searchEventWindowMs)).toBeUndefined()
  })

  it('keeps the latest click of a reward', () => {
    const storage = memoryStorage()
    rememberSearchClick(storage, click, 1000)
    rememberSearchClick(storage, { ...click, queryID: 'q2' }, 2000)

    expect(takeSearchClick(storage, 'r1', 3000)).toStrictEqual({ ...click, queryID: 'q2' })
  })

  it('reads stored data it did not write as no clicks', () => {
    const storage = memoryStorage()
    storage.setItem('SALAD_SEARCH_CLICKS', '{"r1":{"queryID":1},"r2":"x"')

    expect(takeSearchClick(storage, 'r1', 1000)).toBeUndefined()
  })

  it('works without storage, remembering nothing', () => {
    rememberSearchClick(throwingStorage, click, 1000)

    expect(takeSearchClick(throwingStorage, 'r1', 1000)).toBeUndefined()
  })
})

describe('search conversion', () => {
  it('sends a conversion for a reward found by a search within the hour, with the signed-in user', () => {
    const storage = memoryStorage()
    rememberSearchClick(storage, click, 1000)
    const { options, beacons } = conversionOptions(storage, 5000, 'user-1')

    sendSearchConversion(options, 'r1')

    expect(beacons).toStrictEqual([
      {
        url: 'https://insights.algolia.io/1/events?X-Algolia-Application-Id=APP&X-Algolia-API-Key=search-key',
        body: {
          events: [
            {
              eventType: 'conversion',
              eventName: 'Reward Redeemed',
              index: 'rewards_price_asc',
              userToken: 'anonymous-1',
              authenticatedUserToken: 'user-1',
              queryID: 'q1',
              objectIDs: ['r1'],
            },
          ],
        },
      },
    ])
  })

  it('sends nothing for a reward no search click found', () => {
    const storage = memoryStorage()
    rememberSearchClick(storage, click, 1000)
    const { options, beacons } = conversionOptions(storage, 5000)

    sendSearchConversion(options, 'r2')

    expect(beacons).toStrictEqual([])
  })

  it('never throws, even when sending fails', () => {
    const storage = memoryStorage()
    rememberSearchClick(storage, click, 1000)
    const { options } = conversionOptions(storage, 5000)

    expect(() => {
      sendSearchConversion(
        {
          ...options,
          beacon: () => {
            throw new Error('no beacon')
          },
        },
        'r1',
      )
    }).not.toThrow()
  })
})
