import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
} from '@mui/material'

import JsonViewer from '../../components/fileviewer/JsonViewer'
import Markdown from '../../components/markdown/Markdown'
import {DevIcon, HelpIcon, PinIcon} from '../../components/misc/icons'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'
import {App} from '../../models/configModels'
import useToggle from '../../hooks/useToggle'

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
            <HelpIcon />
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
  const enabled = useUserStorageEnabled()
  return (
    <Tooltip
      title={
        enabled
          ? pinned
            ? 'Unpin app'
            : 'Pin app'
          : 'Sign in to pin apps'
      }
    >
      <span>
        <IconButton
          size='small'
          aria-label='pin'
          disabled={!enabled}
          color={pinned ? 'primary' : 'default'}
          onClick={() => onPin?.()}
        >
          <PinIcon />
        </IconButton>
      </span>
    </Tooltip>
  )
}
