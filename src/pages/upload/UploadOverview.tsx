import {Box} from '@mui/material'

import EditorContext from '../../components/editor/EditorContext'
import UploadMetadataEditor from '../../components/editor/UploadMetadataEditor'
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
      <Box sx={{mb: 4}}>
        <EditorContext>
          <UploadMetadataEditor editable expandedByDefault />
        </EditorContext>
      </Box>
      <UploadActions>
        <UploadFilesDownload />
      </UploadActions>
      <UploadFilesTable data={data} navigatePath={(path) => ['files', path]} />
      {hasReadme && <UploadFilePreview file='README.md' sx={{mt: 4}} />}
    </>
  )
}
