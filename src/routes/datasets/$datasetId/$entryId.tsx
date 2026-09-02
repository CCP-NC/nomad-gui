import {createFileRoute, useParams} from '@tanstack/react-router'

import {
  getEntryOptions,
  getEntryWithServerLayoutOptions,
} from '../../../api/queries'
import {isServerLayoutModeEnabled} from '../../../hooks/useLayout'
import EntryPage, {
  ENTRY_PAGE_PENDING_MIN_MS,
  ENTRY_PAGE_PENDING_MS,
  EntryPageLoading,
} from '../../../pages/entry/EntryPage'
import {RouterContext} from '../../__root'

function EntryPagePending() {
  const {datasetId, entryId} = useParams({strict: false})

  return <EntryPageLoading basePath={`/datasets/${datasetId}/${entryId}`} />
}

export const Route = createFileRoute('/datasets/$datasetId/$entryId')({
  component: EntryPage,
  remountDeps: ({params}) => params.entryId,
  pendingComponent: EntryPagePending,
  pendingMs: ENTRY_PAGE_PENDING_MS,
  pendingMinMs: ENTRY_PAGE_PENDING_MIN_MS,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    if (isServerLayoutModeEnabled()) {
      await routerContext.queryClient.prefetchQuery(
        getEntryWithServerLayoutOptions(routerContext.api, params.entryId),
      )
    } else {
      await routerContext.queryClient.prefetchQuery(
        getEntryOptions(routerContext.api, params.entryId),
      )
    }
    return null
  },
})
