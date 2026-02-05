import {createFileRoute} from '@tanstack/react-router'

import DeleteSubpage from '../../../../pages/project/settings/DeleteSubpage'

export const Route = createFileRoute('/projects/$projectId/settings/delete')({
  component: DeleteSubpage,
})
