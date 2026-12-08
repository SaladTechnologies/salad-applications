import { createMemoryHistory } from '@tanstack/react-router'
import { describe, expect, it, vi } from 'vitest'
import { createNavigation } from './navigation.ts'
import { createSearchHistory } from './search-history.ts'

describe('createSearchHistory', () => {
  it('reads, pushes, and replaces the query string', () => {
    const history = createMemoryHistory({ initialEntries: ['/store/search?q=gift'] })
    const searchHistory = createSearchHistory(createNavigation(history), history)
    const { push, replace } = searchHistory

    expect(searchHistory.location.search).toBe('?q=gift')
    push({ pathname: '/store/search', search: '?q=steam' })
    replace({ pathname: '/store/search', search: '?q=steam&size=n_100_n' })

    expect(searchHistory.location.search).toBe('?q=steam&size=n_100_n')
    expect(history).toHaveLength(2)
  })

  it('drops a push of the query string it is already on', () => {
    const history = createMemoryHistory({ initialEntries: ['/store'] })
    const searchHistory = createSearchHistory(createNavigation(history), history)

    const { push } = searchHistory

    push({ pathname: '/store/search', search: '?q=gift' })
    push({ pathname: '/store/search', search: '?q=gift' })

    expect(history).toHaveLength(2)
  })

  it('leaves an empty query string out of the URL', () => {
    const history = createMemoryHistory({ initialEntries: ['/store/search?q=gift'] })
    const searchHistory = createSearchHistory(createNavigation(history), history)
    const { push } = searchHistory

    push({ pathname: '/store/search', search: '?' })

    expect(history.location.href).toBe('/store/search')
  })

  it('tells listeners only of store navigations that change the search, until they stop', () => {
    const history = createMemoryHistory({ initialEntries: ['/earn/demand'] })
    const navigation = createNavigation(history)
    const searchHistory = createSearchHistory(navigation, history)
    const listener = vi.fn<(location: { readonly search: string }) => void>()

    const stop = searchHistory.listen(listener)
    const { push: go } = navigation
    go('/earn/dedicated-nodes')
    go('/store')
    searchHistory.push({ pathname: '/store/search', search: '?q=gift' })
    go('/earn')
    history.back()
    go('/store/')
    go('/store/search?q=steam')
    stop()
    go('/store/search?q=roblox')

    expect(listener.mock.calls).toStrictEqual([[{ search: '' }], [{ search: '?q=steam' }]])
  })

  it('drops a push made after the user has left the store', () => {
    const history = createMemoryHistory({ initialEntries: ['/store'] })
    const navigation = createNavigation(history)
    const searchHistory = createSearchHistory(navigation, history)
    const listener = vi.fn<(location: { readonly search: string }) => void>()
    searchHistory.listen(listener)

    navigation.push('/earn')
    searchHistory.push({ pathname: '/store/search', search: '?q=gift' })

    expect(history.location.pathname).toBe('/earn')
    expect(history).toHaveLength(2)
    expect(listener).not.toHaveBeenCalled()
  })
})
