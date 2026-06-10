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

import JsonViewer from '../../components/fileviewer/JsonViewer'
import {
  ArrowForwardIcon,
  DevIcon,
  DocumentationIcon,
  OpenInNewIcon,
  PinIcon,
} from '../../components/misc/icons'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import config from '../../config'
import {APIEntryPoint} from '../../models/configModels'
import useToggle from '../../hooks/useToggle'

function getApiUrl(prefix: string): string {
  const basePath = config.services.api_base_path?.replace(/\/+$/, '') ?? ''
  return `${basePath}/${prefix}`
}

/**
 * Returns a callback that records the given API as recently visited.
 */
function useAddRecentApi() {
  const {add} = useRecent<RecentItemProps>('apis.recent')
  return (api: APIEntryPoint) => {
    if (!api.id) return
    add(api.id, {
      id: api.id,
      title: api.name || api.id,
      path: api.id_url_safe ? `/apis/${api.id_url_safe}` : '',
      lastVisited: new Date(),
    })
  }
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
        enabled ? (pinned ? 'Unpin API' : 'Pin API') : 'Sign in to pin APIs'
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
  const addRecent = useAddRecentApi()

  return (
    <Tooltip title='Open in an embedded view'>
      <span>
        <IconButton
          disabled={!!api.documentation_absolute_url}
          size='small'
          aria-label='view'
          component={Link}
          to={`/apis/${api.id_url_safe!}`}
          onClick={() => addRecent(api)}
        >
          <ArrowForwardIcon />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export function ApiDocumentationAction({api}: {api: APIEntryPoint}) {
  const addRecent = useAddRecentApi()

  return (
    <Tooltip title='Open documentation'>
      <span>
        <IconButton
          disabled={!api.documentation_absolute_url}
          size='small'
          aria-label='open documentation'
          onClick={() => {
            addRecent(api)
            window.open(
              api.documentation_absolute_url,
              '_blank',
              'noopener,noreferrer',
            )
          }}
        >
          <DocumentationIcon />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export function ApiOpenInNewTabAction({api}: {api: APIEntryPoint}) {
  const addRecent = useAddRecentApi()

  if (!api.prefix) return null

  const url = getApiUrl(api.prefix)
  return (
    <Tooltip title='Open in new tab'>
      <span>
        <IconButton
          disabled={!!api.documentation_absolute_url}
          size='small'
          aria-label='open in new tab'
          onClick={() => {
            addRecent(api)
            window.open(url, '_blank', 'noopener,noreferrer')
          }}
        >
          <OpenInNewIcon />
        </IconButton>
      </span>
    </Tooltip>
  )
}
