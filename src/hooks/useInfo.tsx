import {useQuery} from '@tanstack/react-query'

import {getInfoOptions} from '../api/queries'
import useApi from '../api/useApi'

/**
 * Hook for retrieving the deployment info. Deals with fetching app data from the API, and
 * caching it.
 */
export const useInfo = () => {
  const api = useApi()
  return useQuery(getInfoOptions(api))
}
