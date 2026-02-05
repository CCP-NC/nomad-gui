import {createFileRoute} from '@tanstack/react-router'

import ProjectSettingsPage from '../../../pages/project/settings/ProjectSettingsPage'

export const Route = createFileRoute('/projects/$projectId/settings')({
  component: ProjectSettingsPage,
})
