import {useQuery} from '@tanstack/react-query'

import {InfoModel} from '../models/infoModels'
import useApi from './useApi'

/**
 * Hook for retrieving the deployment info. Deals with fetching app data from the API, and
 * caching it.
 */
export const useInfo = () => {
  const api = useApi()

  return useQuery<InfoModel, unknown>({
    queryKey: ['info'],
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    queryFn: () => api?.get(`info`) as unknown as InfoModel,
  })
}
