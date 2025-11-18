import {Alert, Box, Button, Card, Stack} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'

import SearchField from '../../components/misc/SearchField'
import {PageTitle} from '../../components/page/Page'
import AddUserDialog from '../../components/projectSettings/AddUserDialog'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {TableActions} from '../../components/table/TableActions'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import Value from '../../components/values/containers/Value'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import useApi from '../../hooks/useApi'
import '../../models/groupTypes'
import {
  GraphUserGroupMembersInfo,
  GraphUserGroupResponse,
  GraphUserResponse,
  RestUserGroupEdit,
  userGroupMemberRoleOptions,
} from '../../models/groupTypes'
import {DeleteGroup} from './DeleteGroup'
import {GroupMembersTable} from './GroupMembersTable'
import groupRoute from './groupRoute'

// routeData: GroupResponse with owner and members being full user objects
// stateData: Same as routeData, some fields are editable

function isUserInGraphGroup(
  userId: string,
  graphGroup: GraphUserGroupResponse,
) {
  return graphGroup.members_info?.some((m) => m.user_id == userId)
}

function convertGraphGroupToEditGroup(
  graphGroup: GraphUserGroupResponse,
): RestUserGroupEdit {
  if (graphGroup.members_info?.some((m) => !m.user_id)) {
    throw new Error('Member without user_id in members_info.')
  }

  return {
    group_name: graphGroup.group_name,
    members_info: graphGroup.members_info?.map((m) => ({
      user_id: m.user_id!,
      role: m.role,
    })),
  }
}

export default function GroupEditor({editable = false}) {
  const {reload} = useRoute()
  const api = useApi()
  const routeData = useRouteData(groupRoute) as GraphUserGroupResponse

  const [globalFilter, setGlobalFilter] = useState('')
  const [openUserDialog, setOpenUserDialog] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [stateData, setStateData] = useState(routeData)
  const [isChanged, setIsChanged] = useState(false)
  const [error, setError] = useState('')

  const handleCancel = useCallback(() => {
    setError('')
    setStateData(routeData)
    setIsChanged(false)
    setIsEditMode(false)
    reload()
  }, [reload, routeData])

  const handleSave = useCallback(async () => {
    if (!api) {
      setError('API is not available')
      return
    }

    try {
      const editData = convertGraphGroupToEditGroup(stateData)
      const response = await api.post(
        `groups/${stateData.group_id}/edit`,
        editData as Record<string, unknown>,
        undefined,
      )

      if (response) {
        setError('')
        setIsChanged(false)
        setIsEditMode(false)
        reload()
      }
    } catch (error) {
      setError(
        'An error occurred while saving the group.' +
          (error instanceof Error ? error.message : ''),
      )
    }
  }, [api, reload, stateData])

  const handleChange = useCallback((field: string, value: unknown) => {
    setStateData((prev) => ({...prev, [field]: value}))
    setIsChanged(true)
  }, [])

  const handleUserSelected = useCallback(
    (data: {info: GraphUserResponse; role: string}) => {
      if (!data.info.user_id) return
      if (isUserInGraphGroup(data.info.user_id, stateData)) return

      handleChange('members_info', [
        ...(stateData.members_info || []),
        {
          role: data.role,
          user: data.info,
          user_id: data.info.user_id,
        },
      ])
    },
    [stateData, handleChange],
  )

  const existingUsers = useMemo(
    () => stateData.members_info?.map((m) => m.user as GraphUserResponse) ?? [],
    [stateData.members_info],
  )

  return (
    <Box>
      {editable && (
        <Stack
          direction='row'
          justifyContent='flex-end'
          spacing={1}
          sx={{mb: 1}}
        >
          {isEditMode ? (
            <>
              <Button onClick={handleCancel} variant='contained'>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                variant='contained'
                disabled={!isChanged}
              >
                Save
              </Button>
            </>
          ) : (
            <Button
              onClick={() => {
                setIsEditMode(true)
              }}
              variant='contained'
            >
              Edit
            </Button>
          )}
        </Stack>
      )}
      {error && (
        <Alert
          severity='error'
          onClose={() => {
            setError('')
          }}
        >
          {error}
        </Alert>
      )}
      <Card sx={{padding: 1, mb: 2}}>
        <Stack
          direction='row'
          justifyContent='space-between'
          alignItems='center'
          sx={{flexGrow: 1}}
        >
          <Value
            label='group name'
            editable={isEditMode}
            onChange={(value: string) => handleChange('group_name', value)}
            value={stateData.group_name}
          >
            <Text />
          </Value>
          <Value label='owner' editable={false} value={stateData?.owner?.name}>
            <Text />
          </Value>
          <Value
            label='members'
            editable={false}
            value={stateData?.members_info?.length || '0'}
          >
            <Text />
          </Value>
          <Value label='group id' editable={false} value={stateData.group_id}>
            <Id abbreviated />
            <CopyToClipboard />
          </Value>
        </Stack>
      </Card>
      <TableActions
        title={
          <PageTitle title='Group members' variant='h2' sx={{mb: 0, mt: 0}} />
        }
        primaryActions={
          isEditMode && (
            <>
              <Button
                variant='contained'
                onClick={() => setOpenUserDialog(true)}
                disabled={!isEditMode}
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
          )
        }
        search={
          <SearchField
            placeholder='Search members'
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            onClear={() => setGlobalFilter('')}
          />
        }
      />
      <GroupMembersTable
        groupData={stateData}
        setMembersInfo={(membersInfo: GraphUserGroupMembersInfo) => {
          handleChange('members_info', membersInfo)
        }}
        editable={isEditMode}
      />
      {isEditMode && (
        <Stack direction='row' justifyContent='flex-end' sx={{mt: 1}}>
          <DeleteGroup groupData={stateData} />
        </Stack>
      )}
    </Box>
  )
}
