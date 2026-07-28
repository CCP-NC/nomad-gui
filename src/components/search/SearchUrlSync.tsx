import {useNavigate, useRouter, useSearch} from '@tanstack/react-router'
import {debounce, isEqual} from 'lodash-es'
import qs from 'qs'
import {useEffect, useMemo, useRef} from 'react'

import {useSearchContext} from './SearchContext'

/**
 * Component that synchronizes the SearchContext state with the URL.
 */
export function SearchUrlSync() {
  const {useQueryString} = useSearchContext()
  // eslint-disable-next-line react-compiler/react-compiler
  const getQueryString = useQueryString()
  const navigate = useNavigate()
  const router = useRouter()
  const currentSearch = useSearch({strict: false})
  const isInitialMount = useRef(true)

  const updateUrl = useMemo(
    () =>
      debounce(
        (queryObj: Record<string, unknown>, scheduledPathname: string) => {
          // With keep-alive routes this component stays mounted after
          // navigating away, so a pending timer can fire on another route.
          // `to: '.'` resolves against the location at fire time, so without
          // this gate it would rewrite that route's URL.
          if (router.latestLocation.pathname !== scheduledPathname) {
            return
          }
          navigate({
            to: '.',
            search: queryObj,
            replace: true,
          })
        },
        500,
      ),
    [navigate, router],
  )

  useEffect(() => {
    const queryString = getQueryString()
    const queryObj = qs.parse(queryString)

    if (isInitialMount.current) {
      isInitialMount.current = false
      if (queryString === '' && Object.keys(currentSearch).length > 0) {
        return
      }
    }

    if (!isEqual(queryObj, currentSearch)) {
      updateUrl(queryObj, router.latestLocation.pathname)
    }

    return () => {
      updateUrl.cancel()
    }
  }, [getQueryString, updateUrl, currentSearch, router])

  return null
}
