import {createFileRoute} from '@tanstack/react-router'

import EntryPage from '../../../pages/entry/EntryPage'

export const Route = createFileRoute('/apps/$appPath/$entryId')({
  component: EntryPage,
})
