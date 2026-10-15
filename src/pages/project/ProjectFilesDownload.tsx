import {Button} from '@mui/material'
import {forwardRef} from 'react'

import {DownloadIcon} from '../../components/misc/icons'
import {
  UseProjectFilesDownloadProps,
  useProjectFilesDownload,
} from './useProjectFilesDownload'

type ProjectFilesDownloadProps = UseProjectFilesDownloadProps

const ProjectFilesDownload = forwardRef<
  HTMLButtonElement,
  ProjectFilesDownloadProps
>(function ProjectFilesDownload({path, type, ...props}, ref) {
  const download = useProjectFilesDownload({path, type})
  return (
    <Button variant='outlined' onClick={download} {...props} ref={ref}>
      <DownloadIcon />
    </Button>
  )
})
export default ProjectFilesDownload
