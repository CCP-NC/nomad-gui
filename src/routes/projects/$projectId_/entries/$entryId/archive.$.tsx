import {createFileRoute} from '@tanstack/react-router'

import {getArchiveQuery} from '../../../../../api/queries'
import EntrySection from '../../../../../pages/entry/EntrySection'
import {RouterContext} from '../../../../__root'

export type EntrySearch = {
  preview?: boolean
}

export const Route = createFileRoute(
  '/projects/$projectId_/entries/$entryId/archive/$',
)({
  component: EntrySection,
  validateSearch: (search) => {
    return search as EntrySearch
  },
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getArchiveQuery(routerContext.api, params.entryId, params._splat!),
    )
  },
})
