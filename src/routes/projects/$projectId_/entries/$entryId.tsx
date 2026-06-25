import {createFileRoute} from '@tanstack/react-router'

import {getEntryOptions} from '../../../../api/queries'
import EntryPage from '../../../../pages/entry/EntryPage'
import {RouterContext} from '../../../__root'

export const Route = createFileRoute('/projects/$projectId_/entries/$entryId')({
  component: EntryPage,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getEntryOptions(routerContext.api, params.entryId),
    )
  },
})
