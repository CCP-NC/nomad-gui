import {RJSFSchema} from '@rjsf/utils'
import {useQuery} from '@tanstack/react-query'

import {Api} from '../api/ApiContext'
import useApi from '../api/useApi'

export type ActionResponse = {
  action_instance_id: string
  action_id: string
  status: string
  upload_id: string | undefined
  results: Record<string, unknown>
  input_data: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type ActionSummaryResponse = Omit<
  ActionResponse,
  'results' | 'input_data'
>

export function getActionsQuery(api: Api) {
  return {
    queryKey: ['action-response'],
    queryFn: () => api.get('actions') as Promise<ActionSummaryResponse[]>,
  }
}

/**
 * Hook for retrieving action response.
 */
export function useActionResponse() {
  const api = useApi()

  return useQuery({
    queryKey: ['action-response'],
    staleTime: 60 * 1000, // 60seconds
    // NOTE: the url must have a trailing slash to avoid redirection which causes
    // HTTP/HTTPS mixed content issues
    queryFn: () => api.get('actions') as Promise<ActionSummaryResponse[]>,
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
