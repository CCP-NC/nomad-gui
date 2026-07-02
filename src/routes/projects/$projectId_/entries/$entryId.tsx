import {createFileRoute} from '@tanstack/react-router'

import {
  getEntryOptions,
  getEntryWithServerLayoutOptions,
} from '../../../../api/queries'
import {isServerLayoutModeEnabled} from '../../../../hooks/useLayout'
import EntryPage from '../../../../pages/entry/EntryPage'
import {RouterContext} from '../../../__root'

export const Route = createFileRoute('/projects/$projectId_/entries/$entryId')({
  component: EntryPage,
  loader: ({context, params}) => {
    const routerContext = context as RouterContext
    if (isServerLayoutModeEnabled()) {
      void routerContext.queryClient.prefetchQuery(
        getEntryWithServerLayoutOptions(routerContext.api, params.entryId),
      )
    } else {
      void routerContext.queryClient.prefetchQuery(
        getEntryOptions(routerContext.api, params.entryId),
      )
    }
    return null
  },
})
