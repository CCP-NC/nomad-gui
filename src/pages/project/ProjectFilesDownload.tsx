import {Button} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {forwardRef} from 'react'

import {DownloadIcon} from '../../components/misc/icons'
import {getRawFileUrl} from '../../components/routing/utils'
import {useIsApiLoading} from '../../hooks/useApi'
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
  const [isLoading] = useIsApiLoading()
  const rawFileUrl = getRawFileUrl(path)

  const handleDownload = async () => {
    const downloadUrl = `uploads/${projectId}/${rawFileUrl}?compress=${type !== 'File'}`
    window.location.assign(`${ENV.API_URL}/${downloadUrl}`)
  }
  return (
    <Button
      variant='outlined'
      onClick={handleDownload}
      disabled={isLoading}
      {...props}
      ref={ref}
    >
      <DownloadIcon />
    </Button>
  )
})
export default ProjectFilesDownload
