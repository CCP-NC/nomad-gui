import {ReactNode, useMemo} from 'react'

import type {ActionResponse} from '../../hooks/useActions'
import BaseEventStreamPanel from './BaseEventStreamPanel'
import {ActionEventStreamAccordionHeader, ActionEventStreamFullscreenHeader} from './ActionEventStreamPanelHeader'
import {getSummaryStatus} from './actionEventStreamPanelUtils'
import {useActionEventStream} from './useActionEventStream'

type ActionEventStreamPanelProps = {
  action: ActionResponse
  actions?: ReactNode
}

export default function ActionEventStreamPanel({
  action,
  actions,
}: ActionEventStreamPanelProps) {
  const {events, error, status} = useActionEventStream(
    action.action_instance_id,
    true,
  )
  const countableEvents = useMemo(
    () => events.filter((record) => !record.event.terminal),
    [events],
  )
  const terminalRecord = useMemo(
    () => events.findLast((record) => record.event.terminal),
    [events],
  )

  const summaryStatus = getSummaryStatus(action, terminalRecord)
  const summaryStartTime =
    countableEvents[0]?.event.timestamp ??
    terminalRecord?.event.timestamp ??
    action.created_at
  const summaryEndTime =
    terminalRecord?.event.timestamp ??
    countableEvents[countableEvents.length - 1]?.event.timestamp ??
    action.updated_at
  return (
    <BaseEventStreamPanel
      actions={actions}
      error={error}
      events={events}
      status={status}
      summaryEndTime={summaryEndTime}
      summaryStartTime={summaryStartTime}
      summaryStatus={summaryStatus}
      renderAccordionHeader={(headerProps) => (
        <ActionEventStreamAccordionHeader {...headerProps} />
      )}
      renderFullscreenHeader={({onClose, ...headerProps}) => (
        <ActionEventStreamFullscreenHeader
          actionId={action.action_id}
          instanceId={action.action_instance_id}
          onClose={onClose}
          {...headerProps}
        />
      )}
    />
  )
}
