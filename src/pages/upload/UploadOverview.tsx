import {Typography} from '@mui/material'

import {PageTitle} from '../../components/page/Page'
import useRouteData from '../../components/routing/useRouteData'
import UploadActions from './UploadActions'
import {UploadFilePreview} from './UploadFiles'
import UploadFilesDownload from './UploadFilesDownload'
import UploadFilesTable from './UploadFilesTable'
import uploadRoute, {filesRoute} from './uploadRoute'

export default function UploadOverview() {
  const data = useRouteData(filesRoute)
  const {upload_name} = useRouteData(uploadRoute)
  const hasReadme = Object.keys(data).includes('README.md')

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
      <UploadActions>
        <UploadFilesDownload />
      </UploadActions>
      <UploadFilesTable data={data} navigatePath={(path) => ['files', path]} />
      {hasReadme && <UploadFilePreview file='README.md' sx={{mt: 4}} />}
    </>
  )
}
