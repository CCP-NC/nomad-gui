import {createFileRoute} from '@tanstack/react-router'

import {getEntryLogsOptions} from '../../../../../api/queries'
import EntryLogs from '../../../../../pages/entry/EntryLogs'
import {RouterContext} from '../../../../__root'

export const Route = createFileRoute(
  '/projects/$projectId_/entries/$entryId/logs',
)({
  component: EntryLogs,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getEntryLogsOptions(routerContext.api, params.entryId),
    )
  },
})
