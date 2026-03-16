import {createFileRoute} from '@tanstack/react-router'

import CollaboratorsSubpage from '../../../../pages/project/settings/CollaboratorsSubpage'

export const Route = createFileRoute(
  '/projects/$projectId/settings/collaborators',
)({
  component: CollaboratorsSubpage,
})
