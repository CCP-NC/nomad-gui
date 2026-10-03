import {createFileRoute} from '@tanstack/react-router'

import EntryArchive from '../../../../../pages/entry/EntryArchive'
import EntryArchiveLoading from '../../../../../pages/entry/EntryArchiveLoading'
import {loadArchiveRoute} from '../../../../../pages/entry/archiveRouteLoader'
import {RouterContext} from '../../../../__root'

export type EntrySearch = {
  preview?: boolean
}

export const Route = createFileRoute(
  '/projects/$projectId_/entries/$entryId/archive/$',
)({
  component: EntryArchive,
  pendingComponent: EntryArchiveLoading,
  pendingMs: 150,
  pendingMinMs: 150,
  validateSearch: (search) => {
    return search as EntrySearch
  },
  loader: ({context, params}) =>
    loadArchiveRoute(context as RouterContext, params.entryId, params._splat),
})
