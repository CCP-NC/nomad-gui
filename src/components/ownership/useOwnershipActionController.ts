import {useState} from 'react'

import {OwnershipMutationRequest} from '../../api/mutations'
import {useSnackbar} from '../snackbar/useSnackbar'
import {OwnershipAction} from './OwnershipActionButton'

type OwnershipMutate = (
  request: OwnershipMutationRequest,
  options: {
    onSuccess?: () => void
    onError?: (error: unknown) => void
  },
) => void

type UseOwnershipActionControllerParams = {
  transferId?: string
  mutate: OwnershipMutate
  isPending: boolean
}

export function useOwnershipActionController({
  transferId,
  mutate,
  isPending,
}: UseOwnershipActionControllerParams) {
  const messages = {
    noPending: 'No pending ownership transfer request found.',
    accepted: 'Ownership transfer accepted. You are now the owner.',
    refused: 'Ownership transfer refused.',
    acceptFailed: 'Failed to accept ownership transfer.',
    refuseFailed: 'Failed to refuse ownership transfer request.',
  }

  const [open, setOpen] = useState(false)
  const [activeAction, setActiveAction] = useState<OwnershipAction | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {showError, showSnackbar} = useSnackbar()

  const handleClose = () => {
    if (!isPending) {
      setOpen(false)
      setSubmitError(null)
      setActiveAction(null)
    }
  }

  const handleOpen = () => {
    setSubmitError(null)
    setOpen(true)
  }

  const handleSubmit = (action: OwnershipAction) => {
    if (!transferId) {
      setSubmitError(messages.noPending)
      showError(messages.noPending)
      return
    }

    setSubmitError(null)
    setActiveAction(action)
    mutate(
      {action, transfer_id: transferId},
      {
        onSuccess: () => {
          setOpen(false)
          setActiveAction(null)
          showSnackbar(
            action === 'accept' ? messages.accepted : messages.refused,
            {
              variant: 'success',
            },
          )
        },
        onError: (error) => {
          setActiveAction(null)
          const fallbackMessage =
            action === 'accept' ? messages.acceptFailed : messages.refuseFailed
          const message =
            error instanceof Error
              ? error.message || fallbackMessage
              : fallbackMessage
          setSubmitError(message)
          showError(error)
        },
      },
    )
  }

  return {
    open,
    activeAction,
    submitError,
    handleClose,
    handleOpen,
    handleSubmit,
  }
}
