import {useQuery} from '@tanstack/react-query'

import {getNorthToolsOptions} from '../api/queries'
import useApi from '../api/useApi'

/**
 * Hook for retrieving north tools data.
 */
export function useTools() {
  const api = useApi()
  return useQuery(getNorthToolsOptions(api))
}
