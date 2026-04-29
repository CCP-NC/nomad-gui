import {createFileRoute} from '@tanstack/react-router'

import {
  getEntryQuery,
  getEntryReferencesQuery,
} from '../../../../../api/queries'
import EntryConnectivity from '../../../../../pages/entry/EntryConnectivity'
import {
  getIsEntityEntry,
  getReferencingTargetEntryIds,
} from '../../../../../pages/entry/entryConnectivityHelpers'
import {RouterContext} from '../../../../__root'

export const Route = createFileRoute(
  '/projects/$projectId_/entries/$entryId/connectivity',
)({
  component: EntryConnectivity,
  loader: async ({context, params}) => {
    const {api, queryClient} = context as RouterContext
    const {entryId} = params

    const index = await queryClient.ensureQueryData(getEntryQuery(api, entryId))
    const targetEntryIds = getReferencingTargetEntryIds(index)
    const isEntityEntry = getIsEntityEntry(index)

    await Promise.all([
      queryClient.ensureQueryData(
        getEntryReferencesQuery(api, entryId, {targetEntryIds}),
      ),
      queryClient.ensureQueryData(getEntryReferencesQuery(api, entryId)),
      queryClient.ensureQueryData(
        getEntryReferencesQuery(api, entryId, {
          mode: 'sample-history',
          enabled: isEntityEntry,
        }),
      ),
    ])
  },
})
