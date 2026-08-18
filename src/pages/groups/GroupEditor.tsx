import {Box, Card, Divider, Stack, Typography} from '@mui/material'

import {PageActions} from '../../components/page/PageActions'
import CollaboratorSelector from '../../components/projectSettings/CollaboratorSelector'
import CollaboratorsTable from '../../components/projectSettings/CollaboratorsTable'
import CopyToClipboardAction from '../../components/values/actions/CopyToClipboardAction'
import Value from '../../components/values/containers/Value'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import '../../models/groupTypes'
import {
  GraphUserGroupResponse,
  GraphUserResponse,
  userGroupMemberRoleOptions,
} from '../../models/groupTypes'
import {DeleteGroup} from './DeleteGroup'

// routeData: GroupResponse with owner and members being full user objects
// stateData: Same as routeData, some fields are editable

function isUserInGraphGroup(
  userId: string,
  graphGroup: GraphUserGroupResponse,
) {
  return graphGroup.members_info?.some((m) => m.user_id == userId)
}

type GroupEditorProps = {
  data: GraphUserGroupResponse
  onChange: (field: string, value: unknown) => void
  editable?: boolean
}

export default function GroupEditor({
  data,
  onChange,
  editable = false,
}: GroupEditorProps) {
  const collaboratorUsers =
    data.members_info?.map((member) => ({
      role: member.role ?? 'member',
      info: member.user as GraphUserResponse,
    })) ?? []
  const handleUsersChanged = (
    users: {role: string; info: GraphUserResponse}[],
  ) => {
    onChange(
      'members_info',
      users.map(({role, info}) => ({
        role: role as 'member' | 'maintainer' | 'owner',
        user: info,
        user_id: info.user_id!,
      })),
    )
  }

  return (
    <Box>
      <PageActions title='Group Info' />
      <Card sx={{padding: 1, mb: 2}}>
        <Stack
          direction={{xs: 'column', md: 'row'}}
          spacing={3}
          alignItems='stretch'
          sx={{flexGrow: 1}}
        >
          <Stack spacing={2} sx={{flex: 2, minWidth: 0}}>
            <Value
              label='Group name'
              fullWidth
              editable={editable}
              onChange={(value: string) => onChange('group_name', value)}
              value={data.group_name}
            >
              <Text />
            </Value>
            <Value
              label='Description'
              fullWidth
              editable={editable}
              onChange={(value: string) => onChange('description', value)}
              value={data.description ?? ''}
            >
              <Text inputProps={{multiline: true, minRows: 3}} />
            </Value>
          </Stack>
          <Divider
            orientation='vertical'
            flexItem
            sx={{display: {xs: 'none', md: 'block'}}}
          />
          <Stack
            spacing={2}
            sx={{
              flex: 1,
              minWidth: 0,
              pl: {xs: 0, md: 3},
            }}
          >
            <Value label='Owner' editable={false} value={data?.owner?.name}>
              <Text />
            </Value>
            <Value
              label='Members'
              editable={false}
              value={data?.members_info?.length || '0'}
            >
              <Text />
            </Value>
            <Value label='Group ID' editable={false} value={data.group_id}>
              <Id abbreviated />
              <CopyToClipboardAction />
            </Value>
          </Stack>
        </Stack>
      </Card>

      <PageActions title='Group Members' />
      {editable && (
        <Card sx={{padding: 3, mb: 2}}>
          <Typography variant='h4' sx={{mb: 2}}>
            Add members
          </Typography>
          <Divider sx={{mb: 3, mx: -3}} />
          <CollaboratorSelector
            users={collaboratorUsers}
            groups={[]}
            onUsersChanged={handleUsersChanged}
            showTable={false}
          />
        </Card>
      )}
      <CollaboratorsTable
        users={collaboratorUsers}
        groups={[]}
        readOnly={!editable}
        roleOptions={Object.values(userGroupMemberRoleOptions)}
        onUsersChanged={editable ? handleUsersChanged : () => {}}
        onGroupsChanged={() => {}}
      />
      {editable && (
        <Stack direction='row' justifyContent='flex-end' sx={{mt: 1}}>
          <DeleteGroup groupData={data} />
        </Stack>
      )}
    </Box>
  )
}
