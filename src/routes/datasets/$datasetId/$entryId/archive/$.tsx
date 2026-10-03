import {createFileRoute} from '@tanstack/react-router'

import EntryArchive from '../../../../../pages/entry/EntryArchive'
import EntryArchiveLoading from '../../../../../pages/entry/EntryArchiveLoading'
import {loadArchiveRoute} from '../../../../../pages/entry/archiveRouteLoader'
import {RouterContext} from '../../../../__root'

export const Route = createFileRoute('/datasets/$datasetId/$entryId/archive/$')(
  {
    component: EntryArchive,
    pendingComponent: EntryArchiveLoading,
    loader: ({context, params}) =>
      loadArchiveRoute(
        context as RouterContext,
        params.entryId,
        params._splat,
        {
          alwaysAwaitSection: true,
        },
      ),
  },
)
