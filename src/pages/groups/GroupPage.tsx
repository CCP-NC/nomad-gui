import {Button} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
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
  const [isEditMode, setIsEditMode] = useState(false)
  const [stateData, setStateData] = useState(data)
  const [isChanged, setIsChanged] = useState(false)
  const groupEditMutation = useGroupEdit(stateData.group_id!)

  const handleCancel = useCallback(() => {
    setStateData(data)
    setIsChanged(false)
    setIsEditMode(false)
  }, [data])

  const handleChange = useCallback((field: string, value: unknown) => {
    setStateData((prev) => ({...prev, [field]: value}))
    setIsChanged(true)
  }, [])

  const handleSave = useCallback(() => {
    const editData = convertGraphGroupToEditGroup(stateData)
    groupEditMutation.mutate(editData, {
      onSuccess: () => {
        setIsChanged(false)
        setIsEditMode(false)
      },
      onError: (error: Error) => {
        showError(error)
      },
    })
  }, [groupEditMutation, stateData, showError])

  return (
    <Page>
      <PageHeader
        title={
          <PageHeaderValueTitle label='Group' value={data.group_name} mt={0} />
        }
        actions={
          isEditMode ? (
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
            <>
              <TransferOwnershipButton group={stateData} />
              <OwnershipActionButton group={stateData} />
              {editable && (
                <Button
                  onClick={() => {
                    setIsEditMode(true)
                  }}
                  variant='contained'
                >
                  Edit
                </Button>
              )}
            </>
          )
        }
      />
      <PageContent>
        <GroupEditor
          data={stateData}
          onChange={handleChange}
          editable={editable && isEditMode}
        />
      </PageContent>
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
    members_info: graphGroup.members_info?.map((m) => ({
      user_id: m.user_id!,
      role: m.role,
    })),
  }
}
