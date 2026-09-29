import {Button} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {forwardRef} from 'react'

import {DownloadIcon} from '../../components/misc/icons'
import {getRawFileUrl} from '../../components/routing/utils'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import useAuth from '../../hooks/useAuth'
import {refreshBrowserAuth} from '../../utils/authCookie'
import {ENV} from '../../utils/env'

interface ProjectFilesDownloadProps {
  path: string
  type: string
}

const ProjectFilesDownload = forwardRef<
  HTMLButtonElement,
  ProjectFilesDownloadProps
>(function ProjectFilesDownload({path, type, ...props}, ref) {
  const {projectId} = useParams({strict: false})
  const auth = useAuth()
  const {showError} = useSnackbar()
  const rawFileUrl = getRawFileUrl(path)

  const handleDownload = async () => {
    const downloadUrl = `uploads/${projectId}/${rawFileUrl}?compress=${type !== 'File'}`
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
  }
  return (
    <Button variant='outlined' onClick={handleDownload} {...props} ref={ref}>
      <DownloadIcon />
    </Button>
  )
})
export default ProjectFilesDownload
