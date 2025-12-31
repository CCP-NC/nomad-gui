import {Box} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'

import {PageTitle} from '../../components/page/Page'
import useApi from '../../hooks/useApi'
import usePermissions from '../../hooks/usePermissions'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {getProjectFilesQuery, getProjectQuery} from '../../queries/queries'
import {Route as projectRoute} from '../../routes/projects/$projectId'
import ProjectActions from './ProjectActions'
import {ProjectFilePreview} from './ProjectFiles'
import ProjectFilesTable from './ProjectFilesTable'
import ProjectMetadataEditor from './ProjectMetadataEditor'

export default function ProjectOverview() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const search = projectRoute.useSearch()
  const {data: project} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const {data: files} = useSuspenseQuery(
    getProjectFilesQuery(api!, projectId, '', search),
  )
  const hasReadme = Object.keys(files).includes('README.md')
  const {canWrite} = usePermissions()

  return (
    <>
      <PageTitle title='Project overview' />
      <Box sx={{mb: 4}}>
        <ProjectMetadataEditor data={project as ProjectResponse} />
      </Box>
      <ProjectActions
        projectId={projectId}
        path=''
        project={project}
        files={files}
        canWrite={canWrite}
      />
      <ProjectFilesTable
        path='files'
        projectId={projectId}
        data={files}
        // This table navigates to the files page when a file or folder is opened
        navigatePath={(path) => `files/${path}`}
      />
      {hasReadme && (
        <ProjectFilePreview
          projectId={projectId}
          path={''}
          file='README.md'
          sx={{mt: 4}}
        />
      )}
    </>
  )
}
