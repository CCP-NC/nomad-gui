import {createFileRoute} from '@tanstack/react-router'

import EntryConnectivity from '../../../../../pages/entry/EntryConnectivity'

export const Route = createFileRoute(
  '/projects/$projectId_/entries/$entryId/connectivity',
)({
  component: EntryConnectivity,
})
