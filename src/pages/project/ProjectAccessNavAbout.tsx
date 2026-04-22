import {Stack} from '@mui/material'

import UploadStatus from '../../components/misc/UploadStatus'
import NavAbout from '../../components/navigation/NavAbout'
import Value from '../../components/values/containers/Value'
import Boolean from '../../components/values/primitives/Boolean'
import Text from '../../components/values/primitives/Text'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {getPermissions} from '../../utils/permissions'

export type ProjectAccessNavAboutProps = {
  project: ProjectResponse
}

export default function ProjectAccessNavAbout({
  project,
}: ProjectAccessNavAboutProps) {
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const permissions = getPermissions(user, userGroups, project)
  return (
    <NavAbout
      label='Access'
      title=''
      icon={
        <UploadStatus
          published={project.published}
          with_embargo={project.with_embargo}
          variant='icon'
          {...permissions}
        />
      }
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
