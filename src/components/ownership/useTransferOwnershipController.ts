import {useMemo, useState} from 'react'

import {OwnershipMutationRequest} from '../../api/mutations'
import {UserResponse} from '../../models/graphResponseModels'
import {ShowMessageOptions} from '../snackbar/SnackbarContext'
import {TransferOwnershipButtonAction} from './TransferOwnershipButton'

type OwnershipMutate = (
  request: OwnershipMutationRequest,
  options: {
    onSuccess?: () => void
    onError?: (error: unknown) => void
  },
) => void

type UseTransferOwnershipControllerParams = {
  mutate: OwnershipMutate
  isPending: boolean
  hasPendingTransfer: boolean
  transferId?: string
  canManageTransfer?: boolean
  showSnackbar: (message: string, props: ShowMessageOptions) => void
  showError: (error: unknown) => void
}

export function useTransferOwnershipController({
  mutate,
  isPending,
  hasPendingTransfer,
  transferId,
  canManageTransfer = true,
  showSnackbar,
  showError,
}: UseTransferOwnershipControllerParams) {
  const [open, setOpen] = useState(false)
  const [targetUser, setTargetUser] = useState<UserResponse | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [activeAction, setActiveAction] =
    useState<TransferOwnershipButtonAction>(null)

  const canSubmit = useMemo(
    () =>
      canManageTransfer && !hasPendingTransfer && targetUser !== null && !isPending,
    [canManageTransfer, hasPendingTransfer, targetUser, isPending],
  )

  const handleOpen = () => {
    setSubmitError(null)
    setOpen(true)
  }

  const handleClose = () => {
    if (!isPending) {
      setOpen(false)
      setSubmitError(null)
    }
  }

  const handleUserSelected = (user: UserResponse) => {
    setTargetUser(user)
    setSubmitError(null)
  }

  const handleSubmit = () => {
    const submittedMessage = 'Ownership transfer request has been sent.'
    const submitFailedMessage = 'Failed to request ownership transfer.'
    const normalizedTargetUserId = (targetUser?.user_id || '').trim()

    setSubmitError(null)
    setActiveAction('transfer')
    mutate(
      {
        action: 'transfer',
        payload: {
          target_user: normalizedTargetUserId,
          target_user_type: 'user_id',
        },
      },
      {
        onSuccess: () => {
          setActiveAction(null)
          setOpen(false)
          setTargetUser(null)
          showSnackbar(submittedMessage, {variant: 'success'})
        },
        onError: (error) => {
          setActiveAction(null)
          const message =
            error instanceof Error
              ? error.message || submitFailedMessage
              : submitFailedMessage
          setSubmitError(message)
          showError(error)
        },
      },
    )
  }

  const handleCancelPendingRequest = () => {
    const noPendingMessage = 'No pending ownership transfer request found.'
    const canceledMessage = 'Pending ownership transfer request canceled.'
    const cancelFailedMessage = 'Failed to cancel ownership transfer request.'

    if (!transferId) {
      setSubmitError(noPendingMessage)
      showSnackbar(noPendingMessage, {variant: 'error'})
      return
    }

    setSubmitError(null)
    setActiveAction('cancel')
    mutate(
      {action: 'cancel', transfer_id: transferId},
      {
        onSuccess: () => {
          setActiveAction(null)
          setOpen(false)
          setTargetUser(null)
          showSnackbar(canceledMessage, {variant: 'success'})
        },
        onError: (error) => {
          setActiveAction(null)
          const message =
            error instanceof Error
              ? error.message || cancelFailedMessage
              : cancelFailedMessage
          setSubmitError(message)
          showError(error)
        },
      },
    )
  }

  return {
    open,
    targetUser,
    submitError,
    activeAction,
    canSubmit,
    handleOpen,
    handleClose,
    handleUserSelected,
    handleSubmit,
    handleCancelPendingRequest,
  }
}
