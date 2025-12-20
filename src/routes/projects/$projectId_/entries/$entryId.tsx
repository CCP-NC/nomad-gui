import {createFileRoute} from '@tanstack/react-router'

import EntryPage from '../../../../pages/entry/EntryPage'
import {getEntryQuery} from '../../../../queries/queries'
import {RouterContext} from '../../../../routeExports'

export const Route = createFileRoute('/projects/$projectId_/entries/$entryId')({
  component: EntryPage,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getEntryQuery(routerContext.api, params.entryId),
    )
  },
})
