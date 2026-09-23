import {useMemo} from 'react'

/** Extracts the searchable strings for a single item. */
export type SearchTextExtractor<T> = (item: T) => (string | null | undefined)[]

/** Decides whether an item passes a filter (e.g. a selected chip group). */
export type ItemFilter<T> = (item: T) => boolean

/**
 * Maps a filter source (e.g. a chip group's state key) to the predicate it
 * currently contributes. An item passes when it satisfies every predicate in
 * the object.
 */
export type ItemFilters<T> = Record<string, ItemFilter<T>>

const NO_FILTERS: ItemFilters<unknown> = {}

/**
 * The `useMemo` here is deliberate and must stay: React Compiler only caches
 * functions that call a hook, and this one doesn't, so it is left uncompiled.
 * Without the memo the index is rebuilt every render, which also busts the
 * compiler's cache in {@link useFilteredItems} via `searchIndex`.
 */
export function useSearchIndex<T>(
  items: T[],
  getSearchTexts: SearchTextExtractor<T>,
): string[][] {
  return useMemo(
    () =>
      items.map((item) =>
        getSearchTexts(item)
          .filter((text): text is string => Boolean(text))
          .map((text) => text.toLowerCase()),
      ),
    [items, getSearchTexts],
  )
}

export function matchesSearchTerm(
  searchTexts: string[],
  searchTerm: string,
): boolean {
  const needle = searchTerm.trim().toLowerCase()
  if (!needle) return true
  return searchTexts.some((text) => text.includes(needle))
}

/**
 * Filters `items` by a free-text search term and a set of filters (e.g. chip
 * groups). An item is kept when it matches the search term AND passes every
 * filter. The text search is backed by a memoized index (see
 * {@link useSearchIndex}), so the string extraction only runs when `items`
 * change.
 *
 * `filters` maps a filter source to its predicate (e.g. `{state: (tool) =>
 * ...}` for a selected chip group); an item is kept when it passes every
 * predicate in the object.
 */
export function useFilteredItems<T>({
  items,
  searchTerm,
  getSearchTexts,
  filters = NO_FILTERS as ItemFilters<T>,
}: {
  items: T[]
  searchTerm: string
  getSearchTexts: SearchTextExtractor<T>
  filters?: ItemFilters<T>
}): T[] {
  const searchIndex = useSearchIndex(items, getSearchTexts)
  const activeFilters = Object.values(filters)
  return items.filter(
    (item, index) =>
      matchesSearchTerm(searchIndex[index], searchTerm) &&
      activeFilters.every((filter) => filter(item)),
  )
}
