import {createFileRoute} from '@tanstack/react-router'

import GeneralSubpage from '../../../../pages/project/settings/GeneralSubpage'

export const Route = createFileRoute('/projects/$projectId/settings/general')({
  component: GeneralSubpage,
})
