import {createFileRoute} from '@tanstack/react-router'

import ProjectSettings from '../../../pages/project/ProjectSettings'

export const Route = createFileRoute('/projects/$projectId/settings')({
  component: ProjectSettings,
})
