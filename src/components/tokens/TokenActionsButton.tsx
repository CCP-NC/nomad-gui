import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack,
  Tooltip,
} from '@mui/material'
import {MouseEvent, useState} from 'react'

import {
  useRevokePersonalAccessToken,
  useRotatePersonalAccessToken,
} from '../../api/mutations'
import {PersonalAccessToken} from '../../models/patModels'
import {WarningListBox} from '../WarningListBox'
import {CancelIcon, ReplayIcon} from '../misc/icons'
import {getPersonalAccessTokenStatus} from './utils'

type TokenAction = 'rotate' | 'revoke'

/**
 * The action button in dialog for revoke/rotate PAT.
 */
export default function TokenActionsButton({
  token,
  onTokenReady,
}: {
  token: PersonalAccessToken
  onTokenReady: (rawToken: string) => void
}) {
  const status = getPersonalAccessTokenStatus(token)
  const [pendingAction, setPendingAction] = useState<TokenAction | null>(null)
  const rotateMutation = useRotatePersonalAccessToken()
  const revokeMutation = useRevokePersonalAccessToken()
  const isPending = rotateMutation.isPending || revokeMutation.isPending

  if (status === 'Expired' || status === 'Revoked') {
    return null
  }

  const handleDialogClose = () => {
    if (!isPending) {
      setPendingAction(null)
    }
  }

  const handleConfirm = async () => {
    if (pendingAction === 'rotate') {
      const result = await rotateMutation.mutateAsync(token.id)
      onTokenReady(result.raw_token)
      setPendingAction(null)
      return
    }

    if (pendingAction === 'revoke') {
      await revokeMutation.mutateAsync(token.id)
      setPendingAction(null)
    }
  }

  const renderDialog = () => {
    if (!pendingAction) {
      return null
    }

    const verb = pendingAction === 'rotate' ? 'Rotate' : 'Revoke'
    const pendingLabel = pendingAction === 'rotate' ? 'Rotating...' : 'Revoking...'

    return (
      <Dialog
        open={!!pendingAction}
        onClose={isPending ? undefined : handleDialogClose}
        fullWidth
      >
        <DialogTitle>
          {verb} the token &apos;{token.name}&apos;?
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <DialogContentText>
              Are you sure you want to {pendingAction} the token{' '}
              <code>{token.name}</code>?
            </DialogContentText>
            <WarningListBox
              texts={
                pendingAction === 'rotate'
                  ? [
                      'Rotating revokes the current token and replaces it with a new one',
                      'This action cannot be undone',
                    ]
                  : ['This action cannot be undone']
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={() => void handleConfirm()}
            color='primary'
            disabled={isPending}
          >
            {isPending ? pendingLabel : verb}
          </Button>
        </DialogActions>
      </Dialog>
    )
  }

  return (
    <>
      <Stack direction='row' spacing={0.5}>
        <Tooltip title='Rotate token'>
          <span>
            <IconButton
              size='small'
              aria-label='Rotate token'
              onClick={(event: MouseEvent<HTMLButtonElement>) => {
                event.stopPropagation()
                setPendingAction('rotate')
              }}
              disabled={isPending}
            >
              <ReplayIcon fontSize='small' />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title='Revoke token'>
          <span>
            <IconButton
              size='small'
              aria-label='Revoke token'
              onClick={(event: MouseEvent<HTMLButtonElement>) => {
                event.stopPropagation()
                setPendingAction('revoke')
              }}
              disabled={isPending}
              color='error'
            >
              <CancelIcon fontSize='small' />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
      {renderDialog()}
    </>
  )
}
