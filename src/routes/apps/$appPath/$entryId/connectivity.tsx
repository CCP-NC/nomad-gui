import {createFileRoute} from '@tanstack/react-router'

import EntryConnectivity from '../../../../pages/entry/EntryConnectivity'

export const Route = createFileRoute('/apps/$appPath/$entryId/connectivity')({
  component: EntryConnectivity,
})
