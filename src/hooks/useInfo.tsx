import {useQuery} from '@tanstack/react-query'

import {InfoModel} from '../models/infoModels'
import useApi from './useApi'

/**
 * Hook for retrieving the deployment info. Deals with fetching app data from the API, and
 * caching it.
 */
export const useInfo = () => {
  const api = useApi()

  // NOTE: The info data cannot be persisted at the moment as it is too big to store into
  // localStorage.
  return useQuery({
    queryKey: ['info'],
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    queryFn: () => api?.get(`info`) as Promise<InfoModel>,
  })
}
