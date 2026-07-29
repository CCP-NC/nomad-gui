import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'

import {KeyboardArrowDownIcon} from '../misc/icons'
import DisplayString from '../values/utils/DisplayString'

export type OwnershipAction = 'accept' | 'refuse'
export type OwnershipActionState = OwnershipAction | null

type OwnershipActionButtonProps = {
  open: boolean
  onOpen: () => void
  onClose: () => void
  resourceType: string
  resourceName: string
  pendingSourceUserName?: string
  submitError: string | null
  isPending: boolean
  activeAction: OwnershipActionState
  onSubmit: (action: OwnershipAction) => void
  isButtonLoading?: boolean
  isButtonDisabled?: boolean
}

export default function OwnershipActionButton({
  open,
  onOpen,
  onClose,
  resourceType,
  resourceName,
  pendingSourceUserName,
  submitError,
  isPending,
  activeAction,
  onSubmit,
  isButtonLoading = false,
  isButtonDisabled = false,
}: OwnershipActionButtonProps) {
  const titleResourceType = resourceType.toLowerCase()
  const dialogTitle = `Respond to ${titleResourceType} ownership transfer`

  return (
    <>
      <Button
        variant='outlined'
        onClick={onOpen}
        endIcon={<KeyboardArrowDownIcon />}
        disabled={isButtonDisabled}
      >
        {isButtonLoading ? 'Loading...' : 'Ownership Transfer'}
      </Button>
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>{dialogTitle}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {pendingSourceUserName || 'A user'} has asked you to take ownership
            of {titleResourceType}{' '}
            <Box component='span' sx={{whiteSpace: 'nowrap'}}>
              <DisplayString
                component='span'
                variant='inherit'
                sx={{display: 'inline-flex', width: 'auto', maxWidth: '100%'}}
              >
                <strong>{resourceName}</strong>
              </DisplayString>
            </Box>
          </DialogContentText>
          <DialogContentText>
            If you accept, you become the owner and{' '}
            {pendingSourceUserName || 'the previous owner'} will lose access to
            the {titleResourceType}.
          </DialogContentText>
          {submitError && (
            <Alert severity='error' sx={{mt: 2}}>
              {submitError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={isPending}>
            Close
          </Button>
          <Button onClick={() => onSubmit('accept')} disabled={isPending}>
            {isPending && activeAction === 'accept'
              ? 'Accepting...'
              : 'Accept Ownership'}
          </Button>
          <Button onClick={() => onSubmit('refuse')} disabled={isPending}>
            {isPending && activeAction === 'refuse'
              ? 'Refusing...'
              : 'Refuse Ownership'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
