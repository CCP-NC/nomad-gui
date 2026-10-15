import {useParams} from '@tanstack/react-router'
import {useCallback} from 'react'

import {getRawFileUrl} from '../../components/routing/utils'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import useAuth from '../../hooks/useAuth'
import {refreshBrowserAuth} from '../../utils/authCookie'
import {ENV} from '../../utils/env'

export interface UseProjectFilesDownloadProps {
  path: string
  type: string
}

/**
 * Returns a callback that downloads the file or folder at `path` of the
 * current project; folders are downloaded as a zip. Use it directly for
 * `MenuItem`s in the `PageActions` overflow menu, or through
 * `ProjectFilesDownload` for a button.
 */
export function useProjectFilesDownload({
  path,
  type,
}: UseProjectFilesDownloadProps): () => Promise<void> {
  const {projectId} = useParams({strict: false})
  const auth = useAuth()
  const {showError} = useSnackbar()

  return useCallback(async () => {
    const downloadUrl = `uploads/${projectId}/${getRawFileUrl(path)}?compress=${type !== 'File'}`
    let ready = false
    try {
      ready = await refreshBrowserAuth(auth)
    } catch {
      // Unexpected renewal errors also prevent navigation.
    }
    if (!ready) {
      showError(
        'Could not renew your session. Check your connection and retry. If the problem persists, sign out and sign in again.',
      )
      return
    }
    window.location.assign(`${ENV.API_URL}/${downloadUrl}`)
  }, [projectId, path, type, auth, showError])
}
