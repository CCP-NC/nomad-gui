import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
} from '@mui/material'

import PinButton from '../../components/buttons/PinButton'
import JsonViewer from '../../components/fileviewer/JsonViewer'
import Markdown from '../../components/markdown/Markdown'
import {DevIcon, InfoIcon} from '../../components/misc/icons'
import useToggle from '../../hooks/useToggle'
import {App} from '../../models/configModels'

export function AppConfigAction({app}: {app: App}) {
  const [isConfigOpen, toggleConfig] = useToggle(false)

  return (
    <>
      <Tooltip title='App configuration'>
        <IconButton size='small' aria-label='config' onClick={toggleConfig}>
          <DevIcon />
        </IconButton>
      </Tooltip>

      {isConfigOpen && (
        <Dialog open onClose={toggleConfig}>
          <DialogTitle>{'App configuration'}</DialogTitle>
          <DialogContent>
            <JsonViewer value={app} defaultInspectDepth={1} />
          </DialogContent>
          <DialogActions>
            <Button aria-label='close' onClick={toggleConfig}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}

export function AppReadmeAction({app}: {app: App}) {
  const [isReadmeOpen, toggleReadme] = useToggle(false)

  return (
    <>
      <Tooltip title={app.readme ? 'About this app' : 'This app has no readme'}>
        <span>
          <IconButton
            size='small'
            aria-label='about'
            disabled={!app.readme}
            onClick={toggleReadme}
          >
            <InfoIcon />
          </IconButton>
        </span>
      </Tooltip>

      {isReadmeOpen && (
        <Dialog open onClose={toggleReadme}>
          <DialogTitle>{'About this app'}</DialogTitle>
          <DialogContent>
            <Markdown content={app.readme as string} />
          </DialogContent>
          <DialogActions>
            <Button aria-label='close' onClick={toggleReadme}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}

export function AppPinAction({
  pinned,
  onPin,
}: {
  pinned?: boolean
  onPin?: () => void
}) {
  return (
    <PinButton pinned={pinned} onPin={onPin} itemLabel='app' stopPropagation />
  )
}
