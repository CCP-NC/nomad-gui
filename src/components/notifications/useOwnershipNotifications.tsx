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
      id: `ownership-request-${req.upload_id}-${req.requested_at}`,
      message: (
        <OwnershipNotification
          uploadId={req.upload_id}
          uploadName={req.upload_name}
          event='request'
        />
      ),
    })),
    ...refusals.map((n) => ({
      id: `ownership-refused-${n.upload_id}-${n.created_at}`,
      message: (
        <OwnershipNotification
          uploadId={n.upload_id}
          uploadName={n.upload_name}
          event='refused'
        />
      ),
    })),
  ]

  return {items, isLoading, isError}
}
