import {Box} from '@mui/material'

import EditorContext from '../../components/editor/EditorContext'
import UploadMetadataEditor from '../../components/editor/UploadMetadataEditor'
import useSelect from '../../components/navigation/useSelect'
import {PageTitle} from '../../components/page/Page'
import useRouteData from '../../components/routing/useRouteData'
import UploadActions from './UploadActions'
import {UploadFilePreview} from './UploadFiles'
import UploadFilesDownload from './UploadFilesDownload'
import UploadFilesTable from './UploadFilesTable'
import {filesRoute} from './uploadRoute'

export default function UploadOverview() {
  const {isPage} = useSelect()
  const data = useRouteData(filesRoute)
  const hasReadme = Object.keys(data).includes('README.md')

  return (
    <>
      <PageTitle actions={isPage && <UploadFilesDownload />} />
      <Box sx={{mb: 4}}>
        <EditorContext>
          <UploadMetadataEditor main editable={isPage} />
        </EditorContext>
      </Box>
      {isPage && <UploadActions />}
      <UploadFilesTable data={data} navigatePath={(path) => ['files', path]} />
      {isPage && hasReadme && (
        <UploadFilePreview file='README.md' sx={{mt: 4}} />
      )}
    </>
  )
}
