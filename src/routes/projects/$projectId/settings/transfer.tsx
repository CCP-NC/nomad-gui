import {createFileRoute} from '@tanstack/react-router'

import TransferSubpage from '../../../../pages/project/settings/TransferSubpage'

export const Route = createFileRoute('/projects/$projectId/settings/transfer')({
  component: TransferSubpage,
})
