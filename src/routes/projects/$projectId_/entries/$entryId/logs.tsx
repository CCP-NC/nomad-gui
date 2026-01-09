import {createFileRoute} from '@tanstack/react-router'

import {getEntryLogsQuery} from '../../../../../api/queries'
import EntryLogs from '../../../../../pages/entry/EntryLogs'
import {RouterContext} from '../../../../__root'

export const Route = createFileRoute(
  '/projects/$projectId_/entries/$entryId/logs',
)({
  component: EntryLogs,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getEntryLogsQuery(routerContext.api, params.entryId),
    )
  },
})
