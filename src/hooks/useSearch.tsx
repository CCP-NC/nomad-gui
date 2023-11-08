import {useMemo} from 'react'
import {useSearch as useWouterSearch} from 'wouter/use-location'

import {DefaultToObject} from '../utils/types'
import {Route, useRoute} from './useRoute'

export type RawSearchParams = Record<string, string>

export function useRawSearch() {
  const searchString = useWouterSearch()
  return useMemo(() => {
    const urlSearchParams = new URLSearchParams(
      searchString === '' ? '' : searchString.substring(1),
    )
    return Object.fromEntries(urlSearchParams.entries()) as RawSearchParams
  }, [searchString])
}

export default function useSearch<
  Request = unknown,
  Response = unknown,
  Search = unknown,
>(route?: Route<Request, Response, Search>) {
  const {rawSearch} = useRoute()
  return useMemo(() => {
    if (route?.validateSearch) {
      return route?.validateSearch(rawSearch)
    }
    return rawSearch
  }, [route, rawSearch]) as DefaultToObject<Search>
}
