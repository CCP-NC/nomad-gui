import {useQuery} from '@tanstack/react-query'
import {useCallback} from 'react'

import useApi from './useApi'
import {Tool} from './useNorthTools'

/**
 * Hook for retrieving north tools data.
 */
export function useTools() {
  const api = useApi()

  const selectFn = useCallback(
    (data: {data: Tool[]}) =>
      data.data.reduce(
        (acc, tool) => {
          acc[tool.name] = tool
          return acc
        },
        {} as Record<string, Tool>,
      ),
    [],
  )

  return useQuery({
    queryKey: ['north-tools'],
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    // NOTE: the url must have a trailing slash to avoid redirection which causes
    // HTTP/HTTPS mixed content issues
    queryFn: () => api?.get('north/') as Promise<{data: Tool[]}>,
    select: selectFn,
  })
}
