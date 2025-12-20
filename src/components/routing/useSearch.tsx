import {useNavigate, useSearch} from '@tanstack/react-router'
import {useCallback, useMemo} from 'react'

/**
 * Shallow wrapper around the TanStack Router useSearch that also returns a function to
 * set the search params.
 */
export function useSearchState<T>(): [
  T,
  (updater: T | ((prev: T) => T)) => void,
] {
  const navigate = useNavigate()
  const search = useSearch({strict: false}) as unknown as T

  const setSearch = useCallback(
    (updater: T | ((prev: T) => T)) => {
      navigate({
        to: '.',
        // @ts-expect-error - Type inference issues with TanStack Router's search params
        search: (prev: T) => {
          if (typeof updater === 'function') {
            return (updater as (prev: T) => T)(prev as T)
          }
          return updater
        },
      })
    },
    [navigate],
  )

  return useMemo(() => [search, setSearch], [search, setSearch])
}
