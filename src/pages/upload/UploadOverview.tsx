import {Box} from '@mui/material'

import {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {DirectoryResponse} from '../../models/graphResponseModels'
import UploadActions from './UploadActions'
import {UploadFilePreview} from './UploadFiles'
import UploadFilesTable from './UploadFilesTable'
import UploadMetadataEditor from './UploadMetadataEditor'
import {uploadOverviewRoute} from './uploadRoute'

export default function UploadOverview() {
  const data = useRouteData(uploadOverviewRoute)
  const route = useRoute()
  const uploadId = route.fullMatch[2].params.uploadId
  const hasReadme = Object.keys(data).includes('README.md')

  return (
    <>
      <PageTitle title='Project overview' />
      <Box sx={{mb: 4}}>
        <UploadMetadataEditor />
      </Box>
      <UploadActions uploadId={uploadId as string} />
      <UploadFilesTable
        data={data as DirectoryResponse}
        navigatePath={(path) => ['files', path]}
      />
      {hasReadme && <UploadFilePreview file='README.md' sx={{mt: 4}} />}
    </>
  )
}
