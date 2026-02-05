import {createFileRoute} from '@tanstack/react-router'

import ProjectInfoSubpage from '../../../../pages/project/settings/ProjectInfoSubpage'

export const Route = createFileRoute('/projects/$projectId/settings/')({
  component: ProjectInfoSubpage,
})
