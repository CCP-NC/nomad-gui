import {createFileRoute} from '@tanstack/react-router'

import {
  applyServerLayoutGraphResponse,
  getEntryOptions,
  getEntryWithServerLayoutOptions,
} from '../../../../api/queries'
import {isServerLayoutModeEnabled} from '../../../../hooks/useLayout'
import EntryPage from '../../../../pages/entry/EntryPage'
import {RouterContext} from '../../../__root'

export const Route = createFileRoute('/projects/$projectId_/entries/$entryId')({
  component: EntryPage,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    if (isServerLayoutModeEnabled()) {
      const entryQueryData = await routerContext.queryClient.ensureQueryData(
        getEntryWithServerLayoutOptions(routerContext.api, params.entryId),
      )
      applyServerLayoutGraphResponse(params.entryId, entryQueryData.graph)
    } else {
      await routerContext.queryClient.ensureQueryData(
        getEntryOptions(routerContext.api, params.entryId),
      )
    }
    return null
  },
})
