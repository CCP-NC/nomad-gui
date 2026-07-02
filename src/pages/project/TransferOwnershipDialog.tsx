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

import {WarningListBox} from '../../components/WarningListBox'
import {SearchUser} from '../../components/projectSettings/SearchUser'
import DisplayString from '../../components/values/utils/DisplayString'
import {UserResponse} from '../../models/graphResponseModels'

export type TransferOwnershipDialogProps = {
  open: boolean
  onClose: () => void
  isTransferStateLoading: boolean
  hasPendingTransfer: boolean
  projectName: string
  targetUser: UserResponse | null
  onUserSelected: (user: UserResponse) => void
  submitError: string | null
  isPending: boolean
  activeAction: 'transfer' | 'cancel' | null
  canSubmit: boolean
  onSubmit: () => void
  onCancelPendingRequest: () => void
  pendingTargetUserName?: string
}

export default function TransferOwnershipDialog({
  open,
  onClose,
  isTransferStateLoading,
  hasPendingTransfer,
  projectName,
  targetUser,
  onUserSelected,
  submitError,
  isPending,
  activeAction,
  canSubmit,
  onSubmit,
  onCancelPendingRequest,
  pendingTargetUserName,
}: TransferOwnershipDialogProps) {
  const truncatedProjectName = (
    <Box component='span' sx={{display: 'inline-block', maxWidth: '100%'}}>
      <DisplayString
        component='span'
        variant='body1'
        sx={{display: 'inline-flex', width: 'auto', maxWidth: '100%'}}
      >
        <strong>{projectName}</strong>
      </DisplayString>
    </Box>
  )

  return (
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
            A pending ownership transfer request exists for project{' '}
            {truncatedProjectName} to target user:{' '}
            {pendingTargetUserName || 'unknown'}. Canceling will remove the
            pending request.
          </DialogContentText>
        ) : (
          <>
            <DialogContentText>
              Request ownership transfer for project {truncatedProjectName} to
              target user.
            </DialogContentText>
            <Box mt={2}>
              <WarningListBox
                texts={[
                  'The new owner candidate will gain read-access to the project immediately even before he accepts the ownership.',
                  'Once ownership transfer completes, you will lose ownership of this project.',
                  "You won't be able to access this project anymore unless the collaborators of this project grant you access.",
                ]}
              />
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
  )
}
