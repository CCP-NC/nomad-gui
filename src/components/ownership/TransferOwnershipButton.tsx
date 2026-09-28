import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'

import {UserResponse} from '../../models/graphResponseModels'
import {WarningListBox} from '../WarningListBox'
import {TransferIcon} from '../misc/icons'
import {SearchUser} from '../projectSettings/SearchUser'
import DisplayString from '../values/utils/DisplayString'

export type TransferOwnershipButtonAction = 'transfer' | 'cancel' | null

export type TransferOwnershipButtonProps = {
  onOpen: () => void
  open: boolean
  onClose: () => void
  isTransferStateLoading: boolean
  hasPendingTransfer: boolean
  resourceType: string
  resourceName: string
  targetUser: UserResponse | null
  onUserSelected: (user: UserResponse) => void
  warningTexts?: string[]
  submitError: string | null
  isPending: boolean
  activeAction: TransferOwnershipButtonAction
  canSubmit: boolean
  onSubmit: () => void
  onCancelPendingRequest: () => void
  pendingTargetUserName?: string
  disabled?: boolean
}

export default function TransferOwnershipButton({
  onOpen,
  open,
  onClose,
  isTransferStateLoading,
  hasPendingTransfer,
  resourceType,
  resourceName,
  targetUser,
  onUserSelected,
  warningTexts,
  submitError,
  isPending,
  activeAction,
  canSubmit,
  onSubmit,
  onCancelPendingRequest,
  pendingTargetUserName,
  disabled,
}: TransferOwnershipButtonProps) {
  const truncatedResourceName = (
    <Box component='span' sx={{display: 'inline-block', maxWidth: '100%'}}>
      <DisplayString
        component='span'
        variant='body1'
        sx={{display: 'inline-flex', width: 'auto', maxWidth: '100%'}}
      >
        <strong>{resourceName}</strong>
      </DisplayString>
    </Box>
  )

  const warningTextsToDisplay = warningTexts || [
    'You will lose ownership once they accept.',
    `They gain read access to the ${resourceType} immediately, even before accepting.`,
  ]

  return (
    <>
      <Button
        variant='outlined'
        onClick={onOpen}
        disabled={disabled || isTransferStateLoading}
        startIcon={<TransferIcon />}
      >
        {isTransferStateLoading
          ? 'Loading...'
          : hasPendingTransfer
            ? 'Cancel Ownership Transfer'
            : 'Transfer Ownership'}
      </Button>
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>
          {hasPendingTransfer
            ? 'Cancel ownership transfer'
            : 'Transfer ownership'}
        </DialogTitle>
        <DialogContent>
          {isTransferStateLoading ? (
            <CircularProgress size={20} />
          ) : hasPendingTransfer ? (
            <DialogContentText>
              A pending ownership transfer request exists for {resourceType}{' '}
              {truncatedResourceName} to target user:{' '}
              {pendingTargetUserName || 'unknown'}. Canceling will remove the
              pending request.
            </DialogContentText>
          ) : (
            <>
              <DialogContentText>
                Choose who should take ownership of {resourceType}{' '}
                {truncatedResourceName}.
              </DialogContentText>
              <Box mt={2}>
                <WarningListBox texts={warningTextsToDisplay} />
              </Box>
              <Box mt={2}>
                <SearchUser
                  selectedUser={targetUser}
                  onUserSelected={onUserSelected}
                />
              </Box>
            </>
          )}
          {submitError && (
            <Alert severity='error' sx={{mt: 2}}>
              {submitError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={onClose}
            disabled={isPending || isTransferStateLoading}
          >
            Close
          </Button>
          {hasPendingTransfer ? (
            <Button
              onClick={onCancelPendingRequest}
              disabled={isPending || isTransferStateLoading}
            >
              {isPending && activeAction === 'cancel'
                ? 'Canceling...'
                : 'Cancel Pending Request'}
            </Button>
          ) : (
            <Button onClick={onSubmit} disabled={!canSubmit}>
              {isPending && activeAction === 'transfer'
                ? 'Submitting...'
                : 'Request Transfer'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  )
}
