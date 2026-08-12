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
  OpenInNewIcon,
  PinIcon,
} from '../../components/misc/icons'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'
import {DashboardInfo} from '../../hooks/useDashboards'
import useToggle from '../../hooks/useToggle'

export function DashboardConfigAction({dashboard}: {dashboard: DashboardInfo}) {
  const [isConfigOpen, toggleConfig] = useToggle(false)

  return (
    <>
      <Tooltip title='Dashboard configuration'>
        <IconButton size='small' aria-label='config' onClick={toggleConfig}>
          <DevIcon />
        </IconButton>
      </Tooltip>

      {isConfigOpen && (
        <Dialog open onClose={toggleConfig}>
          <DialogTitle>{'Dashboard configuration'}</DialogTitle>
          <DialogContent>
            <JsonViewer value={dashboard} defaultInspectDepth={1} />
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

export function DashboardPinAction({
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
            ? 'Unpin dashboard'
            : 'Pin dashboard'
          : 'Sign in to pin dashboards'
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

export function DashboardViewAction({dashboard}: {dashboard: DashboardInfo}) {
  if (!dashboard.launch_modes.includes('embedded')) return null
  return (
    <Tooltip title='Open in an embedded view'>
      <IconButton
        size='small'
        aria-label='view'
        component={Link}
        to={`/dashboard-tools/${dashboard.id_url_safe!}`}
      >
        <ArrowForwardIcon />
      </IconButton>
    </Tooltip>
  )
}

export function DashboardOpenInNewTabAction({
  dashboard,
}: {
  dashboard: DashboardInfo
}) {
  if (!dashboard.launch_modes.includes('tab')) return null
  return (
    <Tooltip title='Open in new tab'>
      <IconButton
        size='small'
        aria-label='open in new tab'
        onClick={() =>
          window.open(dashboard.url, '_blank', 'noopener,noreferrer')
        }
      >
        <OpenInNewIcon />
      </IconButton>
    </Tooltip>
  )
}
