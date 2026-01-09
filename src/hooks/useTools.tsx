import {useQuery} from '@tanstack/react-query'

import {Api} from '../api/ApiContext'
import useApi from '../api/useApi'
import {Tool} from './useNorthTools'

export function getNORTHQuery(api: Api) {
  return {
    queryKey: ['north-tools'],
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    // NOTE: the url must have a trailing slash to avoid redirection which causes
    // HTTP/HTTPS mixed content issues
    queryFn: () => api.get('north/') as Promise<{data: Tool[]}>,
    select: (data: {data: Tool[]}) =>
      data.data.reduce(
        (acc, tool) => {
          acc[tool.name] = tool
          return acc
        },
        {} as Record<string, Tool>,
      ),
  }
}

/**
 * Hook for retrieving north tools data.
 */
export function useTools() {
  const api = useApi()
  return useQuery(getNORTHQuery(api))
}
