import {describe, expect, it} from 'vitest'

import {
  getSearchResultRowLink,
  normalizeSearchResultEntryId,
} from './searchResultNavigation'

describe('search result navigation targets', () => {
  it('builds a link for the Alexandria result that previously appeared inert', () => {
    expect(
      getSearchResultRowLink('zsv4hv9jtoSYdE36FMihjby70swk'),
    ).toEqual({to: 'zsv4hv9jtoSYdE36FMihjby70swk'})
  })

  it('trims identifiers before building the route target', () => {
    expect(normalizeSearchResultEntryId('  entry-1  ')).toBe('entry-1')
    expect(getSearchResultRowLink('  entry-1  ')).toEqual({to: 'entry-1'})
  })

  it('encodes an identifier as one route segment', () => {
    expect(getSearchResultRowLink('entry/with?query#fragment')).toEqual({
      to: 'entry%2Fwith%3Fquery%23fragment',
    })
  })

  it.each([undefined, null, '', '   '])(
    'returns no navigation target for a missing identifier (%j)',
    (entryId) => {
      expect(getSearchResultRowLink(entryId)).toBeUndefined()
    },
  )
})
