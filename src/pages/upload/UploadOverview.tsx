import {Download as DownloadIcon} from '@mui/icons-material'
import {IconButton, TextField, Typography} from '@mui/material'

import {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import UploadActions from './UploadActions'
import UploadFilesTable from './UploadFilesTable'
import uploadRoute, {filesRoute} from './uploadRoute'

export default function UploadOverview() {
  const {navigate} = useRoute()
  const data = useRouteData(filesRoute)
  const {upload_name} = useRouteData(uploadRoute)

  return (
    <>
      <PageTitle
        title={upload_name as string}
        actions={
          <IconButton>
            <DownloadIcon />
          </IconButton>
        }
      />
      <Typography sx={{mb: 4}}>
        Here we can have basic information about the upload: name, id,
        processing status, user, etc. But mostly it should be about root
        directory and README. It would be slightly different from the file view.
        Similar to the github project landing page is slightly different from
        pages for files and sub-directories.
      </Typography>
      <UploadActions sx={{my: 2}}>
        <TextField
          sx={{width: 400}}
          size='small'
          label='Go to file'
          variant='outlined'
        />
      </UploadActions>
      <UploadFilesTable
        data={data}
        navigate={(path) => {
          navigate({path: ['files', path]})
        }}
      />
    </>
  )
}
