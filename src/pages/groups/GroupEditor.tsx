import {Box, Button, Card, Stack} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'

import {PageActions} from '../../components/page/PageActions'
import AddUserDialog from '../../components/projectSettings/AddUserDialog'
import CopyToClipboardAction from '../../components/values/actions/CopyToClipboardAction'
import Value from '../../components/values/containers/Value'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import '../../models/groupTypes'
import {
  GraphUserGroupMembersInfo,
  GraphUserGroupResponse,
  GraphUserResponse,
  userGroupMemberRoleOptions,
} from '../../models/groupTypes'
import {DeleteGroup} from './DeleteGroup'
import {GroupMembersTable} from './GroupMembersTable'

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
  const [openUserDialog, setOpenUserDialog] = useState(false)

  const handleUserSelected = useCallback(
    (d: {info: GraphUserResponse; role: string}) => {
      if (!d.info.user_id) return
      if (isUserInGraphGroup(d.info.user_id, data)) return

      onChange('members_info', [
        ...(data.members_info || []),
        {
          role: d.role,
          user: d.info,
          user_id: d.info.user_id,
        },
      ])
    },
    [data, onChange],
  )

  const existingUsers = useMemo(
    () => data.members_info?.map((m) => m.user as GraphUserResponse) ?? [],
    [data.members_info],
  )

  return (
    <Box>
      <PageActions title='Group Info' />
      <Card sx={{padding: 1, mb: 2}}>
        <Stack
          direction='row'
          justifyContent='space-between'
          alignItems='center'
          sx={{flexGrow: 1}}
        >
          <Value
            label='group name'
            editable={editable}
            onChange={(value: string) => onChange('group_name', value)}
            value={data.group_name}
          >
            <Text />
          </Value>
          <Value label='owner' editable={false} value={data?.owner?.name}>
            <Text />
          </Value>
          <Value
            label='members'
            editable={false}
            value={data?.members_info?.length || '0'}
          >
            <Text />
          </Value>
          <Value label='group id' editable={false} value={data.group_id}>
            <Id abbreviated />
            <CopyToClipboardAction />
          </Value>
        </Stack>
      </Card>

      <PageActions
        title='Group Members'
        xs={{
          right: editable && (
            <>
              <Button
                variant='contained'
                onClick={() => setOpenUserDialog(true)}
                disabled={!editable}
              >
                Add user
              </Button>
              <AddUserDialog
                open={openUserDialog}
                onClose={() => setOpenUserDialog(false)}
                onUserSelected={handleUserSelected}
                existingUsers={existingUsers}
                roleOptions={userGroupMemberRoleOptions}
                defaultRole='member'
              />
            </>
          ),
        }}
      />
      <GroupMembersTable
        groupData={data}
        setMembersInfo={(membersInfo: GraphUserGroupMembersInfo) => {
          onChange('members_info', membersInfo)
        }}
        editable={editable}
      />
      {editable && (
        <Stack direction='row' justifyContent='flex-end' sx={{mt: 1}}>
          <DeleteGroup groupData={data} />
        </Stack>
      )}
    </Box>
  )
}
