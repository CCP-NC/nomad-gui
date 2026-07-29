import {useQuery} from '@tanstack/react-query'

import {getProjectOwnershipRequestsOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {OwnershipNotification} from './OwnershipNotification'
import {UserNotification, UserNotifications} from './UserNotifications'

/**
 * Hook that fetches ownership transfer requests and refusal notifications
 * and returns them as generic UserNotification entries.
 */
export function useOwnershipNotifications(): UserNotifications {
  const api = useApi()
  const {data, isLoading, isError} = useQuery({
    ...getProjectOwnershipRequestsOptions(api!),
    enabled: Boolean(api),
  })

  const requests = data?.requests ?? []
  const refusals = (data?.notifications ?? []).filter(
    (n) => n.event === 'refused',
  )

  const items: UserNotification[] = [
    ...requests.map((req) => ({
      id: `ownership-request-${req.resource_type}-${req.resource_id}-${req.requested_at}`,
      message: (
        <OwnershipNotification
          resourceType={req.resource_type}
          resourceId={req.resource_id}
          resourceName={req.resource_name}
          event='request'
        />
      ),
    })),
    ...refusals.map((n) => ({
      id: `ownership-refused-${n.resource_type}-${n.resource_id}-${n.created_at}`,
      message: (
        <OwnershipNotification
          resourceType={n.resource_type}
          resourceId={n.resource_id}
          resourceName={n.resource_name}
          event='refused'
        />
      ),
    })),
  ]

  return {items, isLoading, isError}
}
