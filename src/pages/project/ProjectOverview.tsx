import {Box} from '@mui/material'
import {useEffect} from 'react'

import {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {DirectoryResponse} from '../../models/graphResponseModels'
import ProjectActions from './ProjectActions'
import {ProjectFilePreview} from './ProjectFiles'
import ProjectFilesTable from './ProjectFilesTable'
import ProjectMetadataEditor from './ProjectMetadataEditor'
import {projectOverviewRoute} from './projectRoute'
import projectRoute from './projectRoute'

export default function ProjectOverview() {
  const data = useRouteData(projectOverviewRoute)
  const route = useRoute()
  const {reload} = useRoute()
  const {process_status} = useRouteData(projectRoute)
  const projectId = route.fullMatch[2].params.projectId
  const hasReadme = Object.keys(data).includes('README.md')

  // Poll the project overview page every 2 seconds if the project is still processing
  useEffect(() => {
    if (process_status === 'PENDING') {
      const intervalId = setInterval(() => {
        reload()
      }, 1000)

      return () => clearInterval(intervalId)
    }
  }, [process_status, reload])

  return (
    <>
      <PageTitle title='Project overview' />
      <Box sx={{mb: 4}}>
        <ProjectMetadataEditor />
      </Box>
      <ProjectActions projectId={projectId as string} />
      <ProjectFilesTable
        data={data as DirectoryResponse}
        navigatePath={(path) => ['files', path]}
      />
      {hasReadme && <ProjectFilePreview file='README.md' sx={{mt: 4}} />}
    </>
  )
}
