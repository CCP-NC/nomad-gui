import {Stack} from '@mui/material'

import UploadStatus from '../../components/misc/UploadStatus'
import NavAbout from '../../components/navigation/NavAbout'
import Value from '../../components/values/containers/Value'
import Boolean from '../../components/values/primitives/Boolean'
import Text from '../../components/values/primitives/Text'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

export type ProjectAccessNavAboutProps = {
  project: ProjectResponse
}

export default function ProjectAccessNavAbout({
  project,
}: ProjectAccessNavAboutProps) {
  return (
    <NavAbout
      label='Access'
      title=''
      icon={<UploadStatus data={project} variant='icon' />}
    >
      <Stack sx={{width: '100%'}} direction='row'>
        <Value value={project.published} label='Published' fullWidth>
          <Boolean />
        </Value>
        <Value value={project.with_embargo} label='Embargoed' fullWidth>
          <Boolean />
        </Value>
        <Value value={project.license} label='License' fullWidth>
          <Text />
        </Value>
      </Stack>
    </NavAbout>
  )
}
