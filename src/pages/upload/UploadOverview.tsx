import {Box} from '@mui/material'

import {PageTitle} from '../../components/page/Page'
import useRouteData from '../../components/routing/useRouteData'
import useViewWriteAbilities from '../../hooks/useViewWriteAbilities'
import {DirectoryResponse} from '../../models/graphResponseModels'
import UploadActions from './UploadActions'
import {UploadFilePreview} from './UploadFiles'
import UploadFilesDownload from './UploadFilesDownload'
import UploadFilesTable from './UploadFilesTable'
import UploadMetadataEditor from './UploadMetadataEditor'
import {uploadOverviewRoute} from './uploadRoute'

export default function UploadOverview() {
  const data = useRouteData(uploadOverviewRoute)
  const hasReadme = Object.keys(data).includes('README.md')
  const {canWrite} = useViewWriteAbilities()
  const editable = canWrite

  return (
    <>
      <PageTitle actions={<UploadFilesDownload />} />
      <Box sx={{mb: 4}}>
        <UploadMetadataEditor main editable={editable} />
      </Box>
      <UploadActions />
      <UploadFilesTable
        data={data as DirectoryResponse}
        navigatePath={(path) => ['files', path]}
      />
      {hasReadme && <UploadFilePreview file='README.md' sx={{mt: 4}} />}
    </>
  )
}
