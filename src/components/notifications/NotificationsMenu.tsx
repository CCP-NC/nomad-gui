import {Badge, IconButton, Popover, Tab, Tabs} from '@mui/material'
import {Theme} from '@mui/material/styles'
import {Box} from '@mui/system'
import {MouseEvent, SyntheticEvent, useState} from 'react'

import {NotificationsIcon} from '../misc/icons'
import SystemNotifications from './SystemNotifications'
import {UserNotifications} from './UserNotifications'
import {useSystemNotifications} from './useSystemNotifications'
import {useUserNotifications} from './useUserNotifications'

const TAB_SYSTEM = 0
const TAB_USER = 1

/**
 * Bell-icon button that opens a popover with two tabs: user notifications
 * (placeholder until the backend exists) and the full archive of system
 * notifications. The system tab is read-only — dismissal only happens via
 * the inline alerts rendered at the top of the page.
 *
 * Intended to be mounted in the page breadcrumbs.
 */
export function NotificationsMenu() {
  const {allNotifications: systemNotifications} = useSystemNotifications()
  const {
    notifications: userNotifications,
    markAsSeen: markUserNotificationAsSeen,
  } = useUserNotifications()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [tab, setTab] = useState(TAB_USER)
  const open = Boolean(anchorEl)

  return (
    <>
      <IconButton
        size='small'
        onClick={(e: MouseEvent<HTMLButtonElement>) =>
          setAnchorEl(e.currentTarget)
        }
        aria-label='notifications'
      >
        <Badge
          badgeContent={userNotifications.items.length}
          color='primary'
          invisible={userNotifications.items.length === 0}
          data-testid='notifications-badge'
        >
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
        transformOrigin={{vertical: 'top', horizontal: 'right'}}
        slotProps={{paper: {sx: {width: 380, maxHeight: 520}}}}
      >
        <Tabs
          value={tab}
          onChange={(_: SyntheticEvent, v: number) => setTab(v)}
          variant='fullWidth'
          sx={(theme: Theme) => ({
            borderBottom: `1px solid ${theme.palette.divider}`,
          })}
        >
          <Tab label='User notifications' value={TAB_USER} />
          <Tab label='System notifications' value={TAB_SYSTEM} />
        </Tabs>
        {tab === TAB_USER && (
          <UserNotifications
            notifications={userNotifications}
            onMarkAsSeen={markUserNotificationAsSeen}
          />
        )}
        {tab === TAB_SYSTEM && (
          <Box sx={{p: 1}}>
            <SystemNotifications notifications={systemNotifications} />
          </Box>
        )}
      </Popover>
    </>
  )
}

export default NotificationsMenu
