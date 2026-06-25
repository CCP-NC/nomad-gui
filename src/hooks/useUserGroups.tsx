import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'

import {getGroupsOptions} from '../api/queries'
import useApi from '../api/useApi'
import {UserGroupResponse} from '../models/graphResponseModels'
import useAuth from './useAuth'

/**
 * Hook for retrieving user groups.
 */
export function useUserGroups(): {
  userGroups: UserGroupResponse[]
  refetchUserGroups: () => Promise<unknown>
} {
  const api = useApi()
  const {user} = useAuth()

  const {data: userGroups, refetch} = useSuspenseQuery({
    ...getGroupsOptions(api!, {user_id: user?.profile?.sub || ''}),
    // @ts-expect-error Placeholder attribute not found by TS
    placeholderData: keepPreviousData,
  })

  return {
    userGroups: userGroups.data,
    refetchUserGroups: refetch,
  }
}
