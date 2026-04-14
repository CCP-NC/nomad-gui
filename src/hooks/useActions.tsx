import {RJSFSchema} from '@rjsf/utils'
import {useInfiniteQuery, useQuery} from '@tanstack/react-query'

import {Api} from '../api/ApiContext'
import useApi from '../api/useApi'

export type ActionUserInputRequest = {
  signal_fn_name: string
  title?: string
  description?: string
  content?: string
  initial_data?: Record<string, unknown>
}

export type SubmittedActionUserInput = {
  signal_fn_name: string
  data: unknown
  title?: string
  description?: string
  content?: string
  timestamp: string
}
export type ActionResponse = {
  action_instance_id: string
  action_id: string
  status: string
  upload_id: string | undefined
  results: Record<string, unknown>
  input_data: Record<string, unknown>
  signal_input_requests: ActionUserInputRequest[]
  signal_inputs_submitted: SubmittedActionUserInput[]
  created_at: string
  updated_at: string
}

export type ActionSummaryResponse = Omit<
  ActionResponse,
  'results' | 'input_data'
>

export type ActionPage = {
  items: ActionSummaryResponse[]
  next_cursor: string | null
  total: number
}

export const ACTIONS_DEFAULT_PAGE_SIZE = 20

type GetActionsInfiniteQueryOptions = {
  page_size?: number
  upload_id?: string
}

export function getActionsInfiniteQuery(
  api: Api,
  options?: GetActionsInfiniteQueryOptions,
) {
  const pageSize = options?.page_size ?? ACTIONS_DEFAULT_PAGE_SIZE
  const uploadId = options?.upload_id

  return {
    queryKey: [
      'action-response',
      {page_size: pageSize, upload_id: uploadId ?? null},
    ],
    queryFn: ({pageParam}: {pageParam: string | undefined}) => {
      return api.get('actions', {
        params: {
          page_size: String(pageSize),
          cursor: pageParam,
          upload_id: uploadId,
        },
      }) as Promise<ActionPage>
    },
    getNextPageParam: (lastPage: ActionPage) =>
      lastPage.next_cursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  }
}

/**
 * Hook for retrieving action responses with cursor-based pagination.
 * Pages are accumulated so the table can display all already-fetched rows
 * without re-fetching them on page-back navigation.
 */
export function useActionsPaged() {
  const api = useApi()

  return useInfiniteQuery({
    ...getActionsInfiniteQuery(api),
    staleTime: 60 * 1000, // 60 seconds
    refetchInterval: 30 * 1000, // 30 seconds
  })
}

export type ActionSchema = {
  json_schema: RJSFSchema
  action_id: string
  name: string | undefined
  plugin_package: string | undefined
  description: string | undefined
  task_queue: string | undefined
  signals?: Record<string, unknown>[]
}

/**
 * Hook for retrieving action schemas.
 */
export function useActionSchemas() {
  const api = useApi()

  return useQuery({
    queryKey: ['action-schema'],
    staleTime: 60 * 1000, // 60seconds
    // NOTE: the url must have a trailing slash to avoid redirection which causes
    // HTTP/HTTPS mixed content issues
    queryFn: () => api.get('actions/schemas') as Promise<Array<ActionSchema>>,
  })
}

/**
 * Hook for retrieving a single action instance.
 */
export function useActionInstance(instanceId: string) {
  const api = useApi()

  return useQuery({
    queryKey: ['action-instance', instanceId],
    staleTime: 60 * 1000, // 60seconds
    queryFn: () => api.get(`actions/${instanceId}`) as Promise<ActionResponse>,
  })
}
