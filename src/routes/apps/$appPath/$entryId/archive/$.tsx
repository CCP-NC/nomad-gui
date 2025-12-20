import {createFileRoute} from '@tanstack/react-router'

import EntrySection from '../../../../../pages/entry/EntrySection'
import {getArchiveQuery} from '../../../../../queries/queries'
import {RouterContext} from '../../../../__root'

export const Route = createFileRoute('/apps/$appPath/$entryId/archive/$')({
  component: EntrySection,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getArchiveQuery(routerContext.api, params.entryId, params._splat!),
    )
  },
})
