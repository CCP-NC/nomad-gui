import {Button} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {
  ProjectOwnershipTransferParams,
  useProjectOwnership,
} from '../../api/mutations'
import {
  getProjectOwnershipTransferStateOptions,
  getUserOptions,
} from '../../api/queries'
import useApi from '../../api/useApi'
import {TransferIcon} from '../../components/misc/icons'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {UserResponse} from '../../models/graphResponseModels'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import TransferOwnershipDialog from './TransferOwnershipDialog'

type TransferOwnershipButtonProps = {
  project: ProjectResponse
}

export function TransferOwnerShipButton({
  project,
}: TransferOwnershipButtonProps) {
  const api = useApi()
  const [open, setOpen] = useState(false)
  const [targetUser, setTargetUser] = useState<UserResponse | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {showError, showSnackbar} = useSnackbar()

  const projectId = project.upload_id as string
  const {data: transferState, isLoading: isTransferStateLoading} = useQuery({
    ...getProjectOwnershipTransferStateOptions(api!, projectId),
    enabled: Boolean(api),
  })
  const {mutate, isPending} = useProjectOwnership(projectId)
  const [activeAction, setActiveAction] = useState<
    'transfer' | 'cancel' | null
  >(null)
  const {data: pendingTargetUser} = useQuery({
    ...getUserOptions(api!, transferState?.target_user_id as string),
    enabled: Boolean(api) && Boolean(transferState?.target_user_id),
  })
  const hasPendingTransfer = transferState?.pending === true

  const canSubmit = !hasPendingTransfer && targetUser !== null && !isPending

  const handleClose = () => {
    if (!isPending) {
      setOpen(false)
      setSubmitError(null)
    }
  }

  const handleSubmit = () => {
    setSubmitError(null)
    setActiveAction('transfer')
    const normalizedTargetUser = (targetUser?.user_id || '').trim()
    const payload: ProjectOwnershipTransferParams = {
      target_user: normalizedTargetUser,
      target_user_type: 'user_id',
    }
    mutate(
      {action: 'transfer', payload},
      {
        onSuccess: () => {
          setActiveAction(null)
          setOpen(false)
          setTargetUser(null)
          showSnackbar('Ownership transfer request has been sent.', {
            variant: 'success',
          })
        },
        onError: (error) => {
          setActiveAction(null)
          const message =
            error instanceof Error
              ? error.message || 'Failed to request ownership transfer.'
              : 'Failed to request ownership transfer.'
          setSubmitError(message)
          showError(error)
        },
      },
    )
  }

  const handleCancelTransferRequest = () => {
    if (!transferState?.transfer_id) {
      const message =
        'No pending ownership transfer request found for this project.'
      setSubmitError(message)
      showSnackbar(message, {variant: 'error'})
      return
    }

    setSubmitError(null)
    setActiveAction('cancel')
    mutate(
      {action: 'cancel', transfer_id: transferState.transfer_id},
      {
        onSuccess: () => {
          setActiveAction(null)
          setOpen(false)
          setTargetUser(null)
          showSnackbar('Pending ownership transfer request canceled.', {
            variant: 'success',
          })
        },
        onError: (error) => {
          setActiveAction(null)
          const message =
            error instanceof Error
              ? error.message || 'Failed to cancel ownership transfer request.'
              : 'Failed to cancel ownership transfer request.'
          setSubmitError(message)
          showError(error)
        },
      },
    )
  }

  return (
    <>
      <Button
        variant='outlined'
        onClick={() => {
          setSubmitError(null)
          setOpen(true)
        }}
        disabled={isTransferStateLoading}
        startIcon={<TransferIcon />}
      >
        {isTransferStateLoading
          ? 'Loading...'
          : hasPendingTransfer
            ? 'Cancel Ownership Transfer'
            : 'Transfer Ownership'}
      </Button>
      <TransferOwnershipDialog
        open={open}
        onClose={handleClose}
        isTransferStateLoading={isTransferStateLoading}
        hasPendingTransfer={hasPendingTransfer}
        projectName={project.upload_name || projectId}
        targetUser={targetUser}
        onUserSelected={(user: UserResponse) => {
          setTargetUser(user)
          setSubmitError(null)
        }}
        submitError={submitError}
        isPending={isPending}
        activeAction={activeAction}
        canSubmit={canSubmit}
        onSubmit={handleSubmit}
        onCancelPendingRequest={handleCancelTransferRequest}
        pendingTargetUserName={pendingTargetUser?.username}
      />
    </>
  )
}

export default TransferOwnerShipButton
