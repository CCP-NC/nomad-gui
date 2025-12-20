import {createFileRoute} from '@tanstack/react-router'

import EntryOverview from '../../../../../pages/entry/EntryOverview'

export const Route = createFileRoute('/projects/$projectId_/entries/$entryId/')(
  {
    component: EntryOverview,
  },
)
