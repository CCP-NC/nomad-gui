import {PermissionsData, getPermissions} from '../utils/permissions'
import useAuth from './useAuth'
import {useUserGroups} from './useUserGroups'

/**
 * Write and read access for one upload or entry. File actions and other
 * editors should use this instead of re-deriving the same checks.
 */
export function usePermissions(sourceData?: PermissionsData) {
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  return getPermissions(user, userGroups, sourceData)
}
