import {createFileRoute} from '@tanstack/react-router'

import {getArchiveOptions} from '../../../../../api/queries'
import EntryArchive, {
  EntryArchiveLoading,
} from '../../../../../pages/entry/EntryArchive'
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
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    try {
      return await routerContext.queryClient.ensureQueryData(
        getArchiveOptions(routerContext.api, params.entryId, params._splat!),
      )
    } catch (error) {
      if (
        (error as {name?: string})?.name === 'CanceledError' ||
        (error as {code?: string})?.code === 'ERR_CANCELED' ||
        (error as {message?: string})?.message === 'Request aborted'
      ) {
        return undefined
      }
      throw error
    }
  },
})
