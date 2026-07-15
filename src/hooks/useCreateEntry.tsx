import {type QueryClient, useMutation, useQueryClient} from '@tanstack/react-query'

import {Api} from '../api/ApiContext'
import {queryKeys} from '../api/queryKeys'
import useApi from '../api/useApi'
import {invalidateSchemaRuntimeForUpload} from '../utils/schemaPackages'
import {JSONObject} from '../utils/types'

export interface CreateEntryParams {
  projectId: string
  path?: string
  filename: string
  m_def: string
  m_def_id?: string
  template?: JSONObject
}

export interface CreateEntryResponse {
  processing?: {
    entry_id?: string
    upload_id?: string
    process_status?: string
    errors?: string[]
    entry?: {
      entry_id?: string
      process_status?: string
      errors?: string[]
    }
  }
}

export type CreateArchiveEntryResult = {
  entryId: string
  uploadId: string
}

export async function createArchiveEntry(
  api: Pick<Api, 'put'>,
  {
    projectId,
    path,
    filename,
    m_def,
    m_def_id,
    template,
    overwriteIfExists = false,
  }: CreateEntryParams & {overwriteIfExists?: boolean},
): Promise<CreateArchiveEntryResult> {
  const archiveData = {
    data: {
      ...(template || {}),
      m_def,
      ...(m_def_id ? {m_def_id} : {}),
    },
  }

  const fileName = `${filename}.archive.json`
  const encodedFolder = path
    ? path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
    : ''
  const response = (await api.put(
    `uploads/${projectId}/raw/${encodedFolder}?file_name=${encodeURIComponent(fileName)}&overwrite_if_exists=${overwriteIfExists ? 'true' : 'false'}&wait_for_processing=true`,
    archiveData,
  )) as CreateEntryResponse

  const processing = response.processing
  const entryId = processing?.entry_id || processing?.entry?.entry_id
  const processStatus = processing?.process_status || processing?.entry?.process_status
  const errors = processing?.errors || processing?.entry?.errors
  if (!entryId) {
    throw new Error('No entry ID returned from server')
  }
  if (processStatus && processStatus !== 'SUCCESS') {
    throw new Error(errors?.join(', ') || 'Failed to create the entry.')
  }

  return {
    entryId,
    uploadId: processing?.upload_id || projectId,
  }
}

export function invalidateCreatedEntryState(
  queryClient: QueryClient,
  projectId: string,
  path?: string,
) {
  invalidateSchemaRuntimeForUpload(projectId)
  queryClient.invalidateQueries({queryKey: queryKeys.project.detail(projectId)})
  queryClient.invalidateQueries({
    queryKey: queryKeys.project.filesPath(projectId, path ?? ''),
  })
  queryClient.invalidateQueries({
    queryKey: queryKeys.entrySchemas.uploaded(),
  })
  queryClient.invalidateQueries({
    queryKey: queryKeys.entrySchemas.uploaded(projectId),
  })
}

export function useCreateEntry() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation<string, Error, CreateEntryParams>({
    mutationFn: async ({
      projectId,
      path,
      filename,
      m_def,
      m_def_id,
      template,
    }) => {
      if (!api) {
        throw new Error('API not available')
      }
      const result = await createArchiveEntry(api, {
        projectId,
        path,
        filename,
        m_def,
        m_def_id,
        template,
      })
      return result.entryId
    },
    onSuccess: (_entryId, {projectId, path}) => {
      invalidateCreatedEntryState(queryClient, projectId, path)
    },
  })
}
