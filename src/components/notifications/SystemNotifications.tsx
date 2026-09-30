import {AlertColor, Box, Stack, Typography} from '@mui/material'
import {RefObject, useRef} from 'react'
import {Virtualizer} from 'virtua'

import {FailedIcon, InfoIcon, SuccessIcon, WarningIcon} from '../misc/icons'
import {EmptyNotifications} from './EmptyNotifications'
import NotificationListItem from './NotificationListItem'
import type {NotificationListProps} from './NotificationsMenu'
import SystemNotification, {SystemNotificationItem} from './SystemNotification'

const severityIcons: Record<AlertColor, typeof InfoIcon> = {
  info: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  error: FailedIcon,
}

export type SystemNotificationsProps = NotificationListProps<
  SystemNotificationItem[]
> & {
  /**
   * When provided, each alert renders a close button that invokes this
   * callback with the notification id.
   */
  disablePlaceholder?: boolean
}

/**
 * Renders a stack of system-wide alerts. Used in two places:
 *   - At the top of the page layout, where it shows only undismissed
 *     notifications and lets the user dismiss them (`disableSeen` +
 *     `onMarkAsSeen`, with the empty placeholder hidden).
 *   - In the notifications menu popover, where it shows the full archive
 *     read-only (no `onMarkAsSeen`).
 */
export function SystemNotifications({
  notifications,
  onMarkAsSeen,
  disablePlaceholder = false,
  virtualized = false,
  viewportHeight = 400,
}: SystemNotificationsProps) {
  const containerRef = useRef<HTMLDivElement>()

  if (!notifications?.length) {
    if (disablePlaceholder) return null
    return <EmptyNotifications label='No system notifications' />
  }

  if (virtualized) {
    return (
      <Box
        ref={containerRef}
        role='region'
        aria-label='Scrollable system notifications'
        tabIndex={0}
        sx={{maxHeight: viewportHeight, width: '100%', overflowY: 'auto'}}
      >
        <Virtualizer scrollRef={containerRef as RefObject<HTMLElement>}>
          {notifications.map((notification, i) => {
            const SeverityIcon = severityIcons[notification.severity]
            return (
              <NotificationListItem
                key={notification.id}
                divider={i < notifications.length - 1}
              >
                {/* Same padding and type as the user notification messages. */}
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    px: 2,
                    py: 1.5,
                    minWidth: 0,
                    overflowWrap: 'anywhere',
                  }}
                >
                  <SeverityIcon
                    fontSize='small'
                    color={notification.severity}
                    aria-label={notification.severity}
                  />
                  <Typography variant='body2' component='div'>
                    {notification.message}
                  </Typography>
                </Box>
              </NotificationListItem>
            )
          })}
        </Virtualizer>
      </Box>
    )
  }

  return (
    <Stack spacing={1} role='region' aria-label='System notifications'>
      {notifications.map((n) => (
        <SystemNotification
          key={n.id}
          notification={n}
          onClose={onMarkAsSeen ? () => onMarkAsSeen(n.id) : undefined}
        />
      ))}
    </Stack>
  )
}

export default SystemNotifications
