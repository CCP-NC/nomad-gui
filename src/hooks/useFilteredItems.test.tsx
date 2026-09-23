import {renderHook} from '@testing-library/react'
import {vi} from 'vitest'

import {
  matchesSearchTerm,
  useFilteredItems,
  useSearchIndex,
} from './useFilteredItems'

interface Item {
  name?: string | null
  description?: string
}

const items: Item[] = [
  {name: 'Alpha', description: 'first item'},
  {name: 'Beta', description: 'second item'},
  {name: null, description: 'nameless'},
]

const getSearchTexts = (item: Item) => [item.name, item.description]

describe('matchesSearchTerm', () => {
  it('matches everything for an empty or whitespace term', () => {
    expect(matchesSearchTerm(['alpha'], '')).toBe(true)
    expect(matchesSearchTerm(['alpha'], '   ')).toBe(true)
  })

  it('matches a case-insensitive substring against lowercased texts', () => {
    expect(matchesSearchTerm(['alpha', 'first item'], 'FIRST')).toBe(true)
    expect(matchesSearchTerm(['alpha', 'first item'], 'zzz')).toBe(false)
  })
})

describe('useSearchIndex', () => {
  it('lowercases and drops empty texts per item', () => {
    const {result} = renderHook(() => useSearchIndex(items, getSearchTexts))
    expect(result.current).toEqual([
      ['alpha', 'first item'],
      ['beta', 'second item'],
      ['nameless'],
    ])
  })

  it('only rebuilds the index when items change', () => {
    const extractor = vi.fn(getSearchTexts)
    const {rerender} = renderHook(
      ({data}: {data: Item[]}) => useSearchIndex(data, extractor),
      {initialProps: {data: items}},
    )
    expect(extractor).toHaveBeenCalledTimes(items.length)

    rerender({data: items})
    expect(extractor).toHaveBeenCalledTimes(items.length)

    rerender({data: [...items, {name: 'Gamma'}]})
    expect(extractor).toHaveBeenCalledTimes(items.length * 2 + 1)
  })
})

describe('useFilteredItems', () => {
  it('filters by the search term', () => {
    const {result} = renderHook(() =>
      useFilteredItems({items, searchTerm: 'beta', getSearchTexts}),
    )
    expect(result.current).toEqual([items[1]])
  })

  it('combines the search term with filter predicates (AND)', () => {
    const {result} = renderHook(() =>
      useFilteredItems({
        items,
        searchTerm: 'item',
        getSearchTexts,
        filters: {name: (item) => item.name === 'Alpha'},
      }),
    )
    expect(result.current).toEqual([items[0]])
  })

  it('returns all items when the term is empty and no filters are given', () => {
    const {result} = renderHook(() =>
      useFilteredItems({items, searchTerm: '', getSearchTexts}),
    )
    expect(result.current).toEqual(items)
  })
})
