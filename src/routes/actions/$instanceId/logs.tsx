import {createFileRoute} from '@tanstack/react-router'

import ActionInstanceLogs from '../../../pages/actions/ActionInstanceLogs'

export const Route = createFileRoute('/actions/$instanceId/logs')({
  component: ActionInstanceLogs,
})
