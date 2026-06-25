import {useQueryClient} from '@tanstack/react-query'
import {useCallback, useContext} from 'react'

import {ApiContext} from '../../api/ApiContext'
import {queryKeys} from '../../api/queryKeys'
import useEntry from '../../pages/entry/EntryContext'
import useArchive from '../archive/useArchive'
import {serializeArchiveForBackend} from '../archive/utils'
import {useSnackbar} from '../snackbar/useSnackbar'

export function resolveRawSaveTarget(
  entryIndex: ReturnType<typeof useEntry>['index'] | undefined,
  archiveEntry: Record<string, unknown>,
) {
  const uploadId =
    (entryIndex?.upload_id as string | undefined) ||
    (archiveEntry.upload_id as string | undefined)
  const mainfilePathCandidate =
    (entryIndex?.mainfile as string | undefined) ||
    (archiveEntry.mainfile_path as string | undefined) ||
    (archiveEntry.mainfile as string | undefined) ||
    ''
  const mainfilePath =
    typeof mainfilePathCandidate === 'string' ? mainfilePathCandidate : ''
  const separatorIndex = mainfilePath.lastIndexOf('/')
  const mainfileDir =
    separatorIndex >= 0 ? mainfilePath.slice(0, separatorIndex + 1) : ''
  const fileName =
    separatorIndex >= 0 ? mainfilePath.slice(separatorIndex + 1) : mainfilePath

  return {uploadId, fileName, mainfileDir, mainfilePath}
}

/**
 * Hook that provides a function to save the current archive via raw PUT,
 * specifically for ActionEditQuantity components.
 */
export function useActionEditQuantitySave() {
  const api = useContext(ApiContext)
  const queryClient = useQueryClient()
  const {index: entryIndex} = useEntry()
  const archive = useArchive()
  const {showError} = useSnackbar()

  const saveAction = useCallback(async () => {
    if (!api || !archive.entry.entry_id) {
      return
    }

    const {uploadId, fileName, mainfileDir} = resolveRawSaveTarget(
      entryIndex,
      archive.entry as unknown as Record<string, unknown>,
    )

    if (!uploadId || !fileName) {
      showError(
        `[ActionEditQuantity] missing upload or mainfile context for entry ${archive.entry.entry_id}`,
      )
      return
    }

    const query = new URLSearchParams({
      file_name: fileName,
      wait_for_processing: 'true',
    }).toString()
    const rawPath = `uploads/${uploadId}/raw/${mainfileDir}?${query}`

    try {
      const snapshot = archive.getValue('') as unknown
      if (
        !snapshot ||
        typeof snapshot !== 'object' ||
        Array.isArray(snapshot)
      ) {
        throw new Error('archive snapshot is not an object')
      }

      const payloadArchive = serializeArchiveForBackend(snapshot) as Record<
        string,
        unknown
      >
      delete payloadArchive.metadata
      delete payloadArchive.results
      delete payloadArchive.processing_logs
      delete payloadArchive.m_ref_archives

      await api.put(rawPath, payloadArchive)

      archive.clearChangeStack()

      // Refresh the current entry archive and specifically the affected section.
      // We use refetchQueries on the root archive key to ensure standard
      // React Query reactivity and components re-rendering.
      await queryClient.refetchQueries({
        queryKey: queryKeys.archive.entry(archive.entry.entry_id),
      })
    } catch (error) {
      showError(error)
      throw error
    }
  }, [api, archive, entryIndex, queryClient, showError])

  return saveAction
}
