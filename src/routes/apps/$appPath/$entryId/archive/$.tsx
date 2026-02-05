import {createFileRoute} from '@tanstack/react-router'

import {getArchiveQuery} from '../../../../../api/queries'
import EntryArchive from '../../../../../pages/entry/EntryArchive'
import {RouterContext} from '../../../../__root'

export const Route = createFileRoute('/apps/$appPath/$entryId/archive/$')({
  component: EntryArchive,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getArchiveQuery(routerContext.api, params.entryId, params._splat!),
    )
  },
})
