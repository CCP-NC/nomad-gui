import {PaginationState, SortingState} from '@tanstack/react-table'
import {useCallback, useMemo} from 'react'

import {useRoute} from '../../hooks/useRoute'
import useSearch from '../../hooks/useSearch'

interface PaginationSortingResult {
  /**
   * Generates a URL with updated pagination parameters.
   *
   * @param newPagination - The new pagination state to be reflected in the URL.
   * @returns A URL string with updated pagination query parameters.
   */
  getPaginationChangeURL: (pagination: PaginationState) => string

  /**
   * Generates a URL with updated sorting parameters.
   *
   * @param newSorting - The new sorting state to be reflected in the URL.
   * @returns A URL string with updated sorting query parameters.
   */
  getSortingChangeURL: (sorting: SortingState) => string
}

/**
 * This hook provides utility functions for managing pagination and sorting state
 * in a URL query string. It is designed to be used with a table component to
 * synchronize its pagination and sorting with the URL.
 *
 * @returns An object containing functions to generate URLs for pagination and sorting changes.
 */
export function useTableNavigation(): PaginationSortingResult {
  const {location} = useRoute()
  // Retrieves search parameters from the current URL
  const search = useSearch() as Record<string, string>

  const getPaginationChangeURL = useCallback(
    (newPagination: PaginationState) => {
      const searchParams = new URLSearchParams(search)
      // Updates the search parameters with new pagination values
      // adjusting the 1-based page index from API to 0-based index for the table
      // more motivation on this can be found the URL below:
      // https://github.com/TanStack/table/issues/1778#issuecomment-566272222
      searchParams.set('page', (newPagination.pageIndex + 1).toString())
      searchParams.set('page_size', newPagination.pageSize.toString())
      return `${location}?${searchParams.toString()}`
    },
    [location, search],
  )

  const getSortingChangeURL = useCallback(
    (newSorting: SortingState) => {
      const searchParams = new URLSearchParams(search)
      if (newSorting.length === 0) {
        // If there's no sorting, removes sorting-related query parameters
        searchParams.delete('order_by')
        searchParams.delete('order')
      } else {
        // If there's sorting, updates sorting-related query parameters
        const sortingDir = newSorting[0].desc === true ? 'desc' : 'asc'
        searchParams.set('order', sortingDir)
        if (newSorting[0].id) {
          searchParams.set('order_by', newSorting[0].id)
        }
      }
      return `${location}?${searchParams.toString()}`
    },
    [location, search],
  )

  return useMemo(
    () => ({
      getPaginationChangeURL,
      getSortingChangeURL,
    }),
    [getPaginationChangeURL, getSortingChangeURL],
  )
}
