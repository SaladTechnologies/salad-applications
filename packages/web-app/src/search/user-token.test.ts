import { describe, expect, it } from 'vitest'
import type { TokenStorage } from './user-token.ts'
import { anonymousUserToken } from './user-token.ts'

/** A storage held in a map. */
const mapStorage = (): TokenStorage & { values: Map<string, string> } => {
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
const blockedStorage: TokenStorage = {
  getItem: () => {
    throw new Error('blocked')
  },
  setItem: () => {
    throw new Error('blocked')
  },
}

describe('the anonymous search user token', () => {
  it('is created once and kept', () => {
    const storage = mapStorage()

    expect(anonymousUserToken(storage, () => 'a')).toBe('anonymous-a')
    expect(anonymousUserToken(storage, () => 'b')).toBe('anonymous-a')
  })

  it('still works when storage is blocked or missing', () => {
    expect(anonymousUserToken(blockedStorage, () => 'c')).toBe('anonymous-c')
    expect(anonymousUserToken(undefined, () => 'd')).toBe('anonymous-d')
  })
})
