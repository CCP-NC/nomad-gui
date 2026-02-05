import {createFileRoute} from '@tanstack/react-router'

import ArchiveSubpage from '../../../../pages/project/settings/ArchiveSubpage'

export const Route = createFileRoute('/projects/$projectId/settings/archive')({
  component: ArchiveSubpage,
})
