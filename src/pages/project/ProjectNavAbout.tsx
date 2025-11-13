import {Stack} from '@mui/material'

import NavAbout from '../../components/navigation/NavAbout'
import useRoute from '../../components/routing/useRoute'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

export type ProjectNavAboutProps = {
  project: ProjectResponse
}

export default function ProjectNavAbout({project}: ProjectNavAboutProps) {
  const {url} = useRoute()
  const projectUrl = `/projects/${project.upload_id}`
  const isProjectPage = projectUrl === url({})

  return (
    <NavAbout
      label='Project'
      title=''
      overviewUrl={isProjectPage ? undefined : projectUrl}
      selectUrl={isProjectPage ? undefined : `${projectUrl}/files`}
    >
      <Stack sx={{width: '100%'}}>
        <Value value={project.upload_id} label='Project ID' fullWidth>
          <Id />
          <CopyToClipboard />
        </Value>
        <Value value={project.upload_name} label='Project name' fullWidth>
          <Text />
          <CopyToClipboard />
        </Value>
        <Value
          value={project.upload_create_time}
          label='Project create time'
          fullWidth
        >
          <Datetime variant='datetime' />
          <CopyToClipboard />
        </Value>
      </Stack>
    </NavAbout>
  )
}
