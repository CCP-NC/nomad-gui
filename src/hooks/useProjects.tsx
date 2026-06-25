import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'
import {useMemo, useState} from 'react'

import {getProjectsOptions} from '../api/queries'
import useApi from '../api/useApi'
import {ProjectsSearch} from '../routes/projects'
import useDebounce from './useDebounce'

export function useProjects(search: ProjectsSearch, debounceDelay: number) {
  const api = useApi()
  const [debouncedUploadName, setDebouncedUploadName] = useState(
    search.upload_name,
  )

  useDebounce(
    () => {
      setDebouncedUploadName(search.upload_name)
    },
    debounceDelay,
    [search.upload_name, debounceDelay],
  )

  const debouncedSearch = useMemo(
    () => ({
      ...search,
      upload_name: debouncedUploadName,
    }),
    [debouncedUploadName, search],
  )

  return useSuspenseQuery({
    ...getProjectsOptions(api!, debouncedSearch),
    // @ts-expect-error Placeholder attribute not found by TS
    placeholderData: keepPreviousData,
  })
}
