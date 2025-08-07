import {Alert, Box, Button, Card, Stack} from '@mui/material'
import {useCallback, useState} from 'react'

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
import {GroupResponse, Members} from '../../models/graphResponseModels'
import {UserGroupEdit} from '../../models/userGroupEditRequestModels'
import {DeleteGroup} from './DeleteGroup'
import {GroupMembersTable} from './GroupMembersTable'
import groupRoute from './groupRoute'

// routeData: GroupResponse with owner and members being full user objects
// stateData: Same as routeData, some fields are editable

export default function GroupEditor({editable = false}) {
  const {reload} = useRoute()
  const api = useApi()
  const routeData = useRouteData(groupRoute) as GroupResponse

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
    const editData: UserGroupEdit = {
      group_name: stateData.group_name,
      members:
        stateData.members?.map((member) => member.user_id as string) || [],
    }

    if (!api) {
      setError('API is not available')
      return
    }

    try {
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
    } catch {
      setError('An error occurred while saving the group.')
    }
  }, [api, reload, stateData])

  const handleChange = useCallback((field: string, value: unknown) => {
    setStateData((prev) => ({...prev, [field]: value}))
    setIsChanged(true)
  }, [])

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
            value={stateData?.members?.length || '0'}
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
                onUserSelected={(data) => {
                  handleChange('members', [
                    ...(stateData.members || []),
                    data.info,
                  ])
                }}
                withRole={false}
                existingUsers={[]}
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
        setMembersData={(members: Members) => {
          handleChange('members', members)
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
