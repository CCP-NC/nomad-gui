import {RJSFSchema, UiSchema} from '@rjsf/utils'
import {useInfiniteQuery, useQuery} from '@tanstack/react-query'


import {Api} from '../api/ApiContext'
import {getActionSchemasQuery} from '../api/queries'
import useApi from '../api/useApi'
import useAuth from './useAuth'
import {useUserGroups} from './useUserGroups'

export type ActionUserInputRequest = {
  signal_fn_name: string
  title?: string
  description?: string
  content?: string
  initial_data?: Record<string, unknown>
}

export const ACTION_ASSET_REF_FIELD = '_nomad_type'
export const ACTION_ASSET_REF_TYPE = 'action_asset_ref'

export type ActionAssetRef = {
  [ACTION_ASSET_REF_FIELD]: typeof ACTION_ASSET_REF_TYPE
  filename: string
  media_type: string
  size: number
  sha256?: string | null
}

export function isActionAssetRef(value: unknown): value is ActionAssetRef {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return (
    record[ACTION_ASSET_REF_FIELD] === ACTION_ASSET_REF_TYPE &&
    typeof record.filename === 'string' &&
    typeof record.media_type === 'string' &&
    typeof record.size === 'number'
  )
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
  uiSchema: UiSchema
  action_id: string
  name: string | undefined
  plugin_package: string | undefined
  description: string | undefined
  task_queue: string | undefined
  groups?: string[]
  users?: string[]
  signals?: Record<string, unknown>[]
}

/**
 * Hook for retrieving action schemas.
 */
export function useActionSchemas() {
  const api = useApi()
  const {user} = useAuth()
  const {userGroups} = useUserGroups()

  const query = useQuery(getActionSchemasQuery(api!))

  const filteredData = query.data?.filter((action) => {
    if (!action.users && !action.groups) return true
    if (
      action.users &&
      user?.profile?.sub &&
      action.users.includes(user.profile.sub)
    ) {
      return true
    }
    if (
      action.groups &&
      userGroups?.some((group) => group.group_id && action.groups?.includes(group.group_id))
    ) {
      return true
    }
    return false
  })

  return {...query, data: filteredData}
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
