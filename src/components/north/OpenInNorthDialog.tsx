import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material'

import {useNorthTools} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'

export interface OpenInNorthDialogProps {
  open: boolean
  onClose: () => void
  toolName: string
  message: string
  showStopOnly: boolean
  path?: string
  projectId?: string
}

export default function OpenInNorthDialog({
  open,
  onClose,
  toolName,
  message,
  showStopOnly,
  path,
  projectId,
}: OpenInNorthDialogProps) {
  const {data: tools} = useTools()
  const {stopTool, openTool, toolStates} = useNorthTools(tools)
  const isStopping = toolStates[toolName]?.state == 'stopping'

  const handleStopAndRetry = async () => {
    await stopTool(toolName)
    onClose()
  }

  const handleOpenTool = () => {
    onClose()
    openTool(toolName, path, undefined, projectId)
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Tool Status</DialogTitle>
      <DialogContent>
        <p>{message}</p>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={handleStopAndRetry}
          color='error'
          disabled={isStopping}
        >
          {isStopping && <CircularProgress size={24} color='inherit' />}
          {isStopping ? `Stopping ${toolName} ...` : `Stop ${toolName}`}
        </Button>
        {!showStopOnly && (
          <Button onClick={handleOpenTool} color='primary'>
            Open {toolName}
          </Button>
        )}
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  )
}
