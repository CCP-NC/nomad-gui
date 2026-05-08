import {useNavigate, useSearch} from '@tanstack/react-router'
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
  const currentSearch = useSearch({strict: false})
  const isInitialMount = useRef(true)

  const updateUrl = useMemo(
    () =>
      debounce((queryObj: Record<string, unknown>) => {
        navigate({
          to: '.',
          search: queryObj,
          replace: true,
        })
      }, 500),
    [navigate],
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
      updateUrl(queryObj)
    }

    return () => {
      updateUrl.cancel()
    }
  }, [getQueryString, updateUrl, currentSearch])

  return null
}
