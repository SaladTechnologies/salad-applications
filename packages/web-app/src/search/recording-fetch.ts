import { vi } from 'vitest'

/** A request a test's `fetch` received. */
export interface SentRequest {
  /** Where it went. */
  readonly url: string
  /** Its JSON body, parsed. */
  readonly body: unknown
}

const urlOf = (input: RequestInfo | URL): string => {
  if (typeof input === 'string') {
    return input
  }
  return input instanceof URL ? input.href : input.url
}

/** Returns a `fetch` for tests that records each request in `sent` and answers every one with the JSON response. */
export const recordingFetch = (sent: SentRequest[], response: unknown, status = 200): typeof fetch =>
  // oxlint-disable-next-line eslint/require-await, typescript/require-await -- fetch returns a promise; this one answers at once
  vi.fn<typeof fetch>(async (input, init) => {
    const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
    sent.push({ url: urlOf(input), body })
    return Response.json(response, { status })
  })
