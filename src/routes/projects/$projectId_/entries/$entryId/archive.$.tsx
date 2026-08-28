import {createFileRoute} from '@tanstack/react-router'

import {getArchiveOptions} from '../../../../../api/queries'
import EntryArchive from '../../../../../pages/entry/EntryArchive'
import EntryArchiveLoading from '../../../../../pages/entry/EntryArchiveLoading'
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
  loader: ({context, params}) => {
    const routerContext = context as RouterContext
    void routerContext.queryClient
      .prefetchQuery(
        getArchiveOptions(routerContext.api, params.entryId, params._splat!),
      )
      .catch(() => undefined)
    return null
  },
})
