import {createFileRoute} from '@tanstack/react-router'

import EntryOverview from '../../../../pages/entry/EntryOverview'

export const Route = createFileRoute('/datasets/$datasetId/$entryId/')({
  component: EntryOverview,
})
