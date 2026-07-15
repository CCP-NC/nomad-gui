import {createFileRoute} from '@tanstack/react-router'

import {getArchiveOptions} from '../../../../../api/queries'
import EntryArchive from '../../../../../pages/entry/EntryArchive'
import {RouterContext} from '../../../../__root'

export const Route = createFileRoute('/datasets/$datasetId/$entryId/archive/$')({
  component: EntryArchive,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getArchiveOptions(routerContext.api, params.entryId, params._splat!),
    )
  },
})
