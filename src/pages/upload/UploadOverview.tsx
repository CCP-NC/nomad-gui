import {TextField, Typography} from '@mui/material'

import {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import UploadFilesTable from './UploadFilesTable'
import uploadRoute, {filesRoute} from './uploadRoute'

export default function UploadOverview() {
  const {navigate} = useRoute()
  const data = useRouteData(filesRoute)
  const {upload_name} = useRouteData(uploadRoute)

  return (
    <>
      <PageTitle title={upload_name as string} />
      <Typography sx={{mb: 4}}>
        Here we can have basic information about the upload: name, id,
        processing status, user, etc. But mostly it should be about root
        directory and README. It would be slightly different from the file view.
        Similar to the github project landing page is slightly different from
        pages for files and sub-directories.
      </Typography>
      <TextField
        sx={{my: 2}}
        fullWidth
        size='small'
        label='Search or filter results'
        variant='outlined'
      />
      <UploadFilesTable
        data={data}
        navigate={(path) => {
          navigate({path: ['files', path]})
        }}
      />
    </>
  )
}
