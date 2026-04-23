import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Tooltip,
} from '@mui/material'

import {CopyIcon} from '../misc/icons'

/**
 * The dialog for copying PAT (only shown once).
 */
export default function TokenSecretDialog({
  title,
  rawToken,
  open,
  onClose,
}: {
  title: string
  rawToken: string
  open: boolean
  onClose: () => void
}) {
  const handleCopy = async () => {
    await navigator.clipboard.writeText(rawToken)
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md'>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{pt: 1}}>
          <Alert severity='warning'>
            This token is only shown once. Copy it now before closing this
            dialog.
          </Alert>
          <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
            <TextField
              value={rawToken}
              size='small'
              InputProps={{readOnly: true}}
              sx={{
                width: {xs: '100%', sm: '56ch'},
                '& input': {fontFamily: 'monospace'},
              }}
            />
            <Tooltip title='Copy token'>
              <IconButton
                aria-label='Copy token'
                onClick={() => void handleCopy()}
                color='primary'
              >
                <CopyIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button startIcon={<CopyIcon />} onClick={() => void handleCopy()}>
          Copy token
        </Button>
      </DialogActions>
    </Dialog>
  )
}
