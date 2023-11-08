import {useCallback, useMemo} from 'react'

import {useRoute} from './useRoute'
import useSearch from './useSearch'

type UpdateData = Record<string, string | null | undefined>

/**
 * Hook for managing URL navigation by updating query parameters.
 * It provides a function to update query parameters and generate updated URLs.
 *
 * @returns A function for updating query parameters in the URL and obtaining the updated URL.
 */
export function useURLNavigation() {
  const {location} = useRoute()
  const search = useSearch() as Record<string, string>

  /**
   * Update URL query parameters based on the provided updates.
   *
   * @param updates - A dictionary specifying the key-value pairs to update in the URL.
   * @returns The updated URL with the new query parameters.
   */
  const updateURL = useCallback(
    (updates: UpdateData) => {
      const searchParams = new URLSearchParams(search)

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined) {
          searchParams.delete(key)
        } else {
          searchParams.set(key, value.toString())
        }
      }

      // Construct and return the updated URL with query parameters.
      return `${location}?${searchParams.toString()}`
    },
    [location, search],
  )

  return useMemo(() => updateURL, [updateURL])
}
