import {Box, Button, Paper, Tooltip} from '@mui/material'

import FilePreview from '../../components/fileviewer/FilePreview'
import {GoToIcon} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PageTitle} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {TableActions} from '../../components/table/TableActions'
import {
  DirectoryResponse,
  FileResponse,
  MIs1,
  Size1,
} from '../../models/graphResponseModels'
import {SxProps} from '../../utils/types'
import OpenInNorthButton from './OpenInNorthButton'
import UploadActions from './UploadActions'
import UploadFilesDownload from './UploadFilesDownload'
import UploadFilesTable from './UploadFilesTable'
import uploadRoute, {filesRoute} from './uploadRoute'

export interface FileResponseWithName extends FileResponse {
  name: string
}

export interface DirectoryResponseWithName {
  name: string
  size: Size1
  m_is?: MIs1
}

export type UploadFilePreviewProps = {
  file?: string
} & SxProps

export function UploadFilePreview({file, sx = {}}: UploadFilePreviewProps) {
  const {rawFileUrl} = useRoute(filesRoute)
  const {upload_id} = useRouteData(uploadRoute)

  const relativeFileUrl = file
    ? `/uploads/${upload_id}/${rawFileUrl}${rawFileUrl.endsWith('/') ? '' : '/'}${encodeURIComponent(file)}`
    : `/uploads/${upload_id}/${rawFileUrl}`

  return (
    <Paper sx={{padding: 2, ...sx}}>
      <FilePreview file={relativeFileUrl} upload_id={upload_id} size={-1} />
    </Paper>
  )
}

export default function UploadFiles() {
  const data = useRouteData<unknown, DirectoryResponse | FileResponse>()
  const {path, url} = useRoute()
  const {upload_id} = useRouteData(uploadRoute)
  const {isPage} = useSelect()
  const hasReadme = Object.keys(data).includes('README.md')

  const primaryActions = [<OpenInNorthButton key={'north'} />]

  const secondaryActions = (
    <Box sx={{display: 'flex', flexDirection: 'row', gap: 1}}>
      {data.entry && (
        <Button
          variant='contained'
          component={Link}
          to={url({
            path: `/uploads/${upload_id}/entries/${
              (data as FileResponse).entry?.entry_id
            }`,
          })}
          endIcon={<GoToIcon />}
        >
          Go to Entry
        </Button>
      )}
      {data.m_is === 'File' && (
        <Tooltip title={'Download file'}>
          <UploadFilesDownload />
        </Tooltip>
      )}
    </Box>
  )

  if (data.m_is === 'File') {
    return (
      <>
        <TableActions
          title={path}
          primaryActions={isPage && primaryActions}
          secondaryActions={isPage && secondaryActions}
        />
        <UploadFilePreview />
      </>
    )
  }

  return (
    <>
      <UploadActions
        title={<PageTitle title='Project files' sx={{mt: 0, mb: 0}} />}
      >
        {secondaryActions}
      </UploadActions>
      <UploadFilesTable data={data} />
      {hasReadme && <UploadFilePreview file={`README.md`} sx={{mt: 4}} />}
    </>
  )
}
