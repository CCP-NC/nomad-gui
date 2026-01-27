import {Button} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useState} from 'react'

import {useDeleteGroup} from '../../api/mutations'
import useApi from '../../api/useApi'
import {DeleteConfirmationDialog} from '../../components/DeleteConfirmationDialog'
import {GraphUserGroupResponse} from '../../models/groupTypes'

interface DeleteGroupProps {
  groupData?: GraphUserGroupResponse
}

export function DeleteGroup({groupData}: DeleteGroupProps) {
  const api = useApi()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const deleteGroup = useDeleteGroup(groupData?.group_id ?? '')

  const handleOpen = () => {
    setError('')
    setOpen(true)
  }

  const handleClose = () => setOpen(false)

  const handleDelete = async (inputName: string) => {
    if (!api) {
      setError('API is not available.')
      return
    }

    if (!groupData?.group_id || inputName !== groupData.group_name) {
      setError('Group name does not match.')
      return
    }

    deleteGroup.mutate(undefined, {
      onSuccess: () => navigate({to: '/groups'}),
      onError: () => setError('An error occurred while deleting the group.'),
    })
  }

  return (
    <>
      <Button variant='contained' color='warning' onClick={handleOpen}>
        Delete Group
      </Button>
      <DeleteConfirmationDialog
        open={open}
        content={`To delete the group, write its name (${groupData?.group_name}) in the text field below.`}
        onClose={handleClose}
        onSubmit={handleDelete}
        expectedName={groupData?.group_name}
        title={'Delete Group'}
        placeholder={'Group name'}
        error={error}
      />
    </>
  )
}
