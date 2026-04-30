import {Stack} from '@mui/material'
import {useLocation} from '@tanstack/react-router'

import NavAbout from '../../components/navigation/NavAbout'
import CopyToClipboardAction from '../../components/values/actions/CopyToClipboardAction'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

export type ProjectNavAboutProps = {
  project: ProjectResponse
}

export default function ProjectNavAbout({project}: ProjectNavAboutProps) {
  const projectUrl = `/projects/${project.upload_id}`
  const pathname = useLocation().pathname
  const isActive = pathname.startsWith(projectUrl)

  return (
    <NavAbout label='Project' title='' to={isActive ? undefined : projectUrl}>
      <Stack sx={{width: '100%'}}>
        <Value value={project.upload_id} label='Project ID' fullWidth>
          <Id />
          <CopyToClipboardAction />
        </Value>
        <Value value={project.upload_name} label='Project name' fullWidth>
          <Text />
          <CopyToClipboardAction />
        </Value>
        <Value
          value={project.upload_create_time}
          label='Project create time'
          fullWidth
        >
          <Datetime variant='datetime' />
          <CopyToClipboardAction />
        </Value>
      </Stack>
    </NavAbout>
  )
}
