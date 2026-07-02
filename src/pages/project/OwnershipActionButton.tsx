import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Menu,
  MenuItem,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {MouseEvent, useState} from 'react'

import {useProjectOwnership} from '../../api/mutations'
import {KeyboardArrowDownIcon} from '../../components/misc/icons'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import DisplayString from '../../components/values/utils/DisplayString'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

type OwnershipAction = 'accept' | 'refuse'

type OwnershipActionButtonProps = {
  project: ProjectResponse
  transferId?: string
}

export default function OwnershipActionButton({
  project,
  transferId,
}: OwnershipActionButtonProps) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null)
  const [selectedAction, setSelectedAction] =
    useState<OwnershipAction>('accept')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const {showError, showSnackbar} = useSnackbar()

  const projectId = project.upload_id as string
  const {mutate, isPending} = useProjectOwnership(projectId)

  const handleClose = () => {
    if (!isPending) {
      setOpen(false)
      setSubmitError(null)
    }
  }

  const handleMenuClose = () => {
    if (!isPending) {
      setMenuAnchorEl(null)
    }
  }

  const handleMenuOpen = (event: MouseEvent<HTMLElement>) => {
    setSubmitError(null)
    setMenuAnchorEl(event.currentTarget)
  }

  const handleSelectAction = (nextAction: OwnershipAction) => {
    setSelectedAction(nextAction)
    setMenuAnchorEl(null)
    setSubmitError(null)
    setOpen(true)
  }

  const handleSubmit = () => {
    if (!transferId) {
      const message =
        'No pending ownership transfer request found for this project.'
      setSubmitError(message)
      showSnackbar(message, {variant: 'error'})
      return
    }

    setSubmitError(null)
    mutate(
      {action: selectedAction, transfer_id: transferId},
      {
        onSuccess: () => {
          setOpen(false)
          if (selectedAction === 'accept') {
            showSnackbar(
              'Ownership transfer accepted. You are now the owner.',
              {
                variant: 'success',
              },
            )
            navigate({to: '/projects/$projectId', params: {projectId}})
          } else if (selectedAction === 'refuse') {
            showSnackbar('Ownership transfer request refused.', {
              variant: 'success',
            })
            navigate({to: '/projects', search: {}})
          }
        },
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message ||
                (selectedAction === 'accept'
                  ? 'Failed to accept ownership transfer.'
                  : 'Failed to refuse ownership transfer request.')
              : selectedAction === 'accept'
                ? 'Failed to accept ownership transfer.'
                : 'Failed to refuse ownership transfer request.'
          setSubmitError(message)
          showError(error)
        },
      },
    )
  }

  const isAcceptAction = selectedAction === 'accept'

  return (
    <>
      <Button
        variant='outlined'
        onClick={handleMenuOpen}
        endIcon={<KeyboardArrowDownIcon />}
      >
        Ownership Transfer
      </Button>
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem key='accept' onClick={() => handleSelectAction('accept')}>
          Accept Ownership
        </MenuItem>
        <MenuItem key='refuse' onClick={() => handleSelectAction('refuse')}>
          Refuse Ownership
        </MenuItem>
      </Menu>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>
          {isAcceptAction ? 'Accept' : 'Refuse'} ownership transfer
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {isAcceptAction ? 'Accept' : 'Refuse'} ownership transfer for
            project{' '}
            <Box component='span' sx={{whiteSpace: 'nowrap'}}>
              <DisplayString
                component='span'
                variant='inherit'
                sx={{display: 'inline-flex', width: 'auto', maxWidth: '100%'}}
              >
                <strong>{project.upload_name || projectId}</strong>
              </DisplayString>
              .
            </Box>
          </DialogContentText>
          <DialogContentText>
            This only succeeds if you have a pending transfer request for this
            project.
          </DialogContentText>
          {submitError && (
            <Alert severity='error' sx={{mt: 2}}>
              {submitError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={isPending}>
            Close
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending
              ? isAcceptAction
                ? 'Accepting...'
                : 'Refusing...'
              : isAcceptAction
                ? 'Accept Ownership'
                : 'Refuse Ownership'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
