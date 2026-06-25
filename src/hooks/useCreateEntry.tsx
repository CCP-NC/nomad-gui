import {useMutation, useQueryClient} from '@tanstack/react-query'

import {queryKeys} from '../api/queryKeys'
import useApi from '../api/useApi'

export interface CreateEntryParams {
  projectId: string
  path?: string
  filename: string
  m_def: string
}

export interface CreateEntryResponse {
  processing?: {
    entry_id: string
  }
}

export function useCreateEntry() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation<string, Error, CreateEntryParams>({
    mutationFn: async ({projectId, path, filename, m_def}) => {
      if (!api) {
        throw new Error('API not available')
      }

      // Construct the archive data with the schema reference
      const archiveData = {data: {m_def: m_def}}

      // Create the entry via API, targeting the current folder when provided
      const fileName = `${filename}.archive.json`
      const encodedFolder = path
        ? path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
        : ''
      const response = (await api.put(
        `uploads/${projectId}/raw/${encodedFolder}?file_name=${encodeURIComponent(fileName)}&overwrite_if_exists=false&wait_for_processing=true`,
        archiveData,
      )) as CreateEntryResponse

      // Get the entry ID from the response
      const entryId = response.processing?.entry_id

      if (!entryId) {
        throw new Error('No entry ID returned from server')
      }

      return entryId
    },
    onSuccess: (_entryId, {projectId, path}) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.project.filesPath(projectId, path ?? ''),
      })
    },
  })
}
