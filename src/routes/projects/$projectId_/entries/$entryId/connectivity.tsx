import {createFileRoute} from '@tanstack/react-router'

import {
  getEntryOptions,
  getEntryReferencesOptions,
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

    const index = await queryClient.ensureQueryData(
      getEntryOptions(api, entryId),
    )
    const targetEntryIds = getReferencingTargetEntryIds(index)
    const isEntityEntry = getIsEntityEntry(index)

    await Promise.all([
      queryClient.ensureQueryData(
        getEntryReferencesOptions(api, entryId, {targetEntryIds}),
      ),
      queryClient.ensureQueryData(getEntryReferencesOptions(api, entryId)),
      queryClient.ensureQueryData(
        getEntryReferencesOptions(api, entryId, {
          mode: 'sample-history',
          enabled: isEntityEntry,
        }),
      ),
    ])
  },
})
