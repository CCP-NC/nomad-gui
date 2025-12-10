import {Box} from '@mui/material'

import {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import usePermissions from '../../hooks/usePermissions'
import {DirectoryResponse} from '../../models/graphResponseModels'
import ProjectActions from './ProjectActions'
import {ProjectFilePreview} from './ProjectFiles'
import ProjectFilesTable from './ProjectFilesTable'
import ProjectMetadataEditor from './ProjectMetadataEditor'
import {projectOverviewRoute} from './projectRoute'

export default function ProjectOverview() {
  const data = useRouteData(projectOverviewRoute)
  const route = useRoute()
  const projectId = route.fullMatch[2].params.projectId
  const hasReadme = Object.keys(data).includes('README.md')
  const {canWrite} = usePermissions()

  return (
    <>
      <PageTitle title='Project overview' />
      <Box sx={{mb: 4}}>
        <ProjectMetadataEditor />
      </Box>
      <ProjectActions projectId={projectId as string} canWrite={canWrite} />
      <ProjectFilesTable
        data={data as DirectoryResponse}
        navigatePath={(path) => ['files', path]}
      />
      {hasReadme && <ProjectFilePreview file='README.md' sx={{mt: 4}} />}
    </>
  )
}
