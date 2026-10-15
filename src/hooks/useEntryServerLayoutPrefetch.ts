import {useQueryClient} from '@tanstack/react-query'
import {useCallback} from 'react'

import {getEntryWithServerLayoutOptions} from '../api/queries'
import useApi from '../api/useApi'
import config from '../config'
import useIntentPrefetch from './useIntentPrefetch'

/** Keep table navigation ahead of the user's click without fetching every row. */
export default function useEntryServerLayoutPrefetch() {
  const api = useApi()
  const queryClient = useQueryClient()

  const prefetch = useCallback(
    async (entryId: string) => {
      if (!config.ui?.entry?.server_layouts) return
      await queryClient.prefetchQuery(
        getEntryWithServerLayoutOptions(api, entryId, {noLoading: true}),
      )
    },
    [api, queryClient],
  )
  const {startPrefetch, cancelPrefetch} = useIntentPrefetch(prefetch)

  return {cancelEntryPrefetch: cancelPrefetch, prefetchEntry: startPrefetch}
}
