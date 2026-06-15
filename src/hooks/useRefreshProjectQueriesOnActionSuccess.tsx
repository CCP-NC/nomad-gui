import {useQueryClient} from '@tanstack/react-query'
import {useEffect, useRef} from 'react'

type RefreshableActionStatus = {
  action_instance_id: string
  status?: string
  upload_id?: string
}

function isSuccessfulActionStatus(status?: string) {
  return status === 'SUCCESS' || status === 'COMPLETED'
}

export default function useRefreshProjectQueriesOnActionSuccess(
  actions: RefreshableActionStatus[],
  enabled: boolean = true,
) {
  const queryClient = useQueryClient()
  const previousStatusesRef = useRef<Record<string, string | undefined>>({})

  useEffect(() => {
    if (!enabled) return

    const previousStatuses = previousStatusesRef.current

    for (const action of actions) {
      const previousStatus = previousStatuses[action.action_instance_id]
      previousStatuses[action.action_instance_id] = action.status

      if (!action.upload_id || !isSuccessfulActionStatus(action.status)) continue
      if (previousStatus === undefined || previousStatus === action.status) {
        continue
      }

      queryClient.resetQueries({queryKey: ['project', action.upload_id]})
      queryClient.invalidateQueries({queryKey: ['projects']})
      break
    }
  }, [actions, enabled, queryClient])
}
