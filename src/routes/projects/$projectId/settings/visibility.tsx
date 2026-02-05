import {createFileRoute} from '@tanstack/react-router'

import VisibilitySubpage from '../../../../pages/project/settings/VisibilitySubpage'

export const Route = createFileRoute(
  '/projects/$projectId/settings/visibility',
)({
  component: VisibilitySubpage,
})
