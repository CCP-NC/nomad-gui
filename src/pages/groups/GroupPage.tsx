import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useBlocker} from '@tanstack/react-router'
import {useCallback, useState} from 'react'

import {useGroupEdit} from '../../api/mutations'
import {getGroupOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import useAuth from '../../hooks/useAuth'
import {
  GraphUserGroupResponse,
  RestUserGroupEdit,
} from '../../models/groupTypes'
import {Route as groupRoute} from '../../routes/groups/$groupId'
import GroupEditor from './GroupEditor'
import OwnershipActionButton from './GroupOwnershipActionButton'
import TransferOwnershipButton from './GroupTransferOwnershipButton'

export default function GroupPage() {
  const api = useApi()
  const {user} = useAuth()
  const {showError} = useSnackbar()
  const {groupId} = groupRoute.useParams()
  const {data} = useSuspenseQuery(getGroupOptions(api!, groupId))
  const member = data?.members_info?.find((m) => m.user_id == user?.profile.sub)
  const editable = ['owner', 'maintainer'].includes(member?.role ?? '')
  const [isEditMode, setIsEditMode] = useState(editable)
  const [stateData, setStateData] = useState(data)
  const [isChanged, setIsChanged] = useState(false)
  const groupEditMutation = useGroupEdit(stateData.group_id!)
  const blocker = useBlocker({
    shouldBlockFn: useCallback(() => isChanged, [isChanged]),
    enableBeforeUnload: () => isChanged,
    withResolver: true,
  })

  const handleCancel = () => {
    setStateData(data)
    setIsChanged(false)
    setIsEditMode(editable)
  }

  const handleChange = (field: string, value: unknown) => {
    setStateData((prev) => ({...prev, [field]: value}))
    setIsChanged(true)
  }

  const handleSave = (onSuccess?: () => void) => {
    const editData = convertGraphGroupToEditGroup(stateData)
    groupEditMutation.mutate(editData, {
      onSuccess: () => {
        setIsChanged(false)
        setIsEditMode(editable)
        onSuccess?.()
      },
      onError: (error: Error) => {
        showError(error)
      },
    })
  }

  const handleStay = () => {
    if (blocker.status === 'blocked') {
      blocker.reset()
    }
  }

  const handleDiscard = () => {
    if (blocker.status === 'blocked') {
      setStateData(data)
      setIsChanged(false)
      blocker.proceed()
    }
  }

  const handleSaveAndLeave = () => {
    if (blocker.status === 'blocked') {
      handleSave(blocker.proceed)
    }
  }

  return (
    <Page>
      <PageHeader
        title={
          <PageHeaderValueTitle label='Group' value={data.group_name} mt={0} />
        }
        actions={
          <>
            {isEditMode && (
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
            )}
            <TransferOwnershipButton group={stateData} />
            <OwnershipActionButton group={stateData} />
          </>
        }
      />
      <PageContent>
        <GroupEditor
          data={stateData}
          onChange={handleChange}
          editable={editable && isEditMode}
        />
      </PageContent>
      <Dialog
        open={blocker.status === 'blocked'}
        onClose={handleStay}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle>Save changes before leaving?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have unsaved changes. Do you want to save them or discard them
            before leaving?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleStay}
            variant='contained'
            sx={{
              backgroundColor: 'common.white',
              color: 'text.primary',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {backgroundColor: 'grey.100'},
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleDiscard} color='error' variant='contained'>
            Discard & leave
          </Button>
          <Button
            onClick={handleSaveAndLeave}
            variant='contained'
            disabled={groupEditMutation.isPending}
          >
            Save & leave
          </Button>
        </DialogActions>
      </Dialog>
    </Page>
  )
}

function convertGraphGroupToEditGroup(
  graphGroup: GraphUserGroupResponse,
): RestUserGroupEdit {
  if (graphGroup.members_info?.some((m) => !m.user_id)) {
    throw new Error('Member without user_id in members_info.')
  }

  return {
    group_name: graphGroup.group_name,
    description: graphGroup.description,
    members_info: graphGroup.members_info?.map((m) => ({
      user_id: m.user_id!,
      role: m.role,
    })),
  }
}
