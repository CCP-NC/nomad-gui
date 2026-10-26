import {useQueryClient, useSuspenseQuery} from '@tanstack/react-query'
import {useSearch} from '@tanstack/react-router'
import {isEmpty} from 'lodash-es'
import {useCallback, useEffect, useRef, useState} from 'react'

import {getDefaultAppOptions} from '../../api/appQueries'
import {getProjectOptions} from '../../api/queries'
import {queryKeys} from '../../api/queryKeys'
import useApi from '../../api/useApi'
import {PageContent} from '../../components/page/PageContent'
import {
  entryLinkProcessingMessage,
  isEntryLinkDisabled,
} from '../../components/project/entryLinkProcessing'
import {
  SearchContext,
  useSearchContext,
} from '../../components/search/SearchContext'
import SearchPage from '../../components/search/SearchPage'
import {SearchUrlSync} from '../../components/search/SearchUrlSync'
import {EntryResponse} from '../../models/graphResponseModels'
import {Route as projectEntriesRoute} from '../../routes/projects/$projectId/entries.index'

type RefreshWhileProcessingProps = {
  processRunning: boolean
  /** When the processing status was last updated. */
  statusUpdatedAt: number
}

/**
 * Refreshes the search results whenever the polled processing status updates
 * while the project is processing, and once more after it has finished. This
 * way entries show up as they get processed.
 */
function RefreshWhileProcessing({
  processRunning,
  statusUpdatedAt,
}: RefreshWhileProcessingProps) {
  const queryClient = useQueryClient()
  const {refresh} = useSearchContext()
  const wasProcessing = useRef(processRunning)
  const lastStatusUpdatedAt = useRef(statusUpdatedAt)

  useEffect(() => {
    if (statusUpdatedAt === lastStatusUpdatedAt.current) return
    lastStatusUpdatedAt.current = statusUpdatedAt

    if (processRunning || wasProcessing.current) {
      // Search results are cached, a refresh must not reuse them
      void queryClient
        .invalidateQueries({
          queryKey: queryKeys.searchEntriesAll,
          refetchType: 'none',
        })
        .then(() => refresh({noLoading: true}))
    }
    wasProcessing.current = processRunning
  }, [processRunning, statusUpdatedAt, queryClient, refresh])

  return null
}

export default function ProjectEntries() {
  const {projectId} = projectEntriesRoute.useParams()
  const api = useApi()
  const {data: projectData, dataUpdatedAt: projectUpdatedAt} = useSuspenseQuery(
    {
      ...getProjectOptions(api!, projectId, true),
      refetchInterval: (query) => {
        const d = query.state.data as {process_running?: boolean} | undefined
        return d?.process_running ? 2000 : false
      },
    },
  )
  const includedEntries = projectData?.included_entries
  const entryLinksDisabled = isEntryLinkDisabled(projectData)

  const {data} = useSuspenseQuery(
    getDefaultAppOptions(api!, [projectId], includedEntries),
  )
  const searchParams = useSearch({strict: false})
  const [initialSearchParams] = useState(() => searchParams)

  // Entries included from other projects are not affected by this project's
  // processing
  const getRowDisabledReason = useCallback(
    (row: EntryResponse) =>
      entryLinksDisabled && row.upload_id === projectId
        ? entryLinkProcessingMessage
        : undefined,
    [entryLinksDisabled, projectId],
  )

  return (
    <PageContent>
      {data && (
        <SearchContext
          initialPagination={data.app.pagination}
          initialColumns={data.app.columns}
          initialRows={data.app.rows}
          initialMenu={data.app.menu}
          initialSearchQuantities={data.searchQuantities}
          initialFiltersLocked={data.app.filters_locked}
          initialDashboard={data.app.dashboard}
          initialSearchSyntaxes={data.app.search_syntaxes}
          initialFilterValues={initialSearchParams}
          initialRequired={data.app.required}
          id={data.app.path}
        >
          <SearchUrlSync />
          <RefreshWhileProcessing
            processRunning={entryLinksDisabled}
            statusUpdatedAt={projectUpdatedAt}
          />
          <SearchPage
            projectId={projectId}
            showIncluded={!isEmpty(includedEntries?.query)}
            getRowDisabledReason={getRowDisabledReason}
            variant='condensed'
          />
        </SearchContext>
      )}
    </PageContent>
  )
}
