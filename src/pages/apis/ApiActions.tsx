import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
} from '@mui/material'
import {Link} from '@tanstack/react-router'
import {useToggle} from 'react-use'

import JsonViewer from '../../components/fileviewer/JsonViewer'
import {
  ArrowForwardIcon,
  DevIcon,
  OpenInNewIcon,
  PinIcon,
} from '../../components/misc/icons'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'
import config from '../../config'
import {APIEntryPoint} from '../../models/configModels'

function getApiUrl(prefix: string): string {
  const basePath = config.services.api_base_path?.replace(/\/+$/, '') ?? ''
  return `${basePath}/${prefix}`
}

export function ApiConfigAction({api}: {api: APIEntryPoint}) {
  const [isConfigOpen, toggleConfig] = useToggle(false)

  return (
    <>
      <Tooltip title='API configuration'>
        <IconButton size='small' aria-label='config' onClick={toggleConfig}>
          <DevIcon />
        </IconButton>
      </Tooltip>

      {isConfigOpen && (
        <Dialog open onClose={toggleConfig}>
          <DialogTitle>{'API configuration'}</DialogTitle>
          <DialogContent>
            <JsonViewer value={api} defaultInspectDepth={1} />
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

export function ApiPinAction({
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
            ? 'Unpin API'
            : 'Pin API'
          : 'Sign in to pin APIs'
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

export function ApiViewAction({api}: {api: APIEntryPoint}) {
  return (
    <Tooltip title='Open in an embedded view'>
      <IconButton
        size='small'
        aria-label='view'
        component={Link}
        to={`/apis/${api.id_url_safe!}`}
      >
        <ArrowForwardIcon />
      </IconButton>
    </Tooltip>
  )
}

export function ApiOpenInNewTabAction({api}: {api: APIEntryPoint}) {
  if (!api.prefix) return null

  const url = getApiUrl(api.prefix)
  return (
    <Tooltip title='Open in new tab'>
      <IconButton
        size='small'
        aria-label='open in new tab'
        onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
      >
        <OpenInNewIcon />
      </IconButton>
    </Tooltip>
  )
}
