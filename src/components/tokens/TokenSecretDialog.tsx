import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from '@mui/material'

import CodeBlock from '../misc/CodeBlock'
import {CopyIcon} from '../misc/icons'
import {WarningListBox} from '../WarningListBox'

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
          <WarningListBox
            texts={[
              'This token is only shown once. Copy it now before closing this dialog.',
            ]}
          />
          <CodeBlock
            code={rawToken}
            preSx={{whiteSpace: 'pre-wrap', wordBreak: 'break-all'}}
          />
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
