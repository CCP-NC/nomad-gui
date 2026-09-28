import {Box, Stack} from '@mui/material'
import {VList} from 'virtua'

import {EmptyNotifications} from './EmptyNotifications'
import type {NotificationListProps} from './NotificationsMenu'
import SystemNotification, {SystemNotificationItem} from './SystemNotification'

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
  if (!notifications?.length) {
    if (disablePlaceholder) return null
    return <EmptyNotifications label='No system notifications' />
  }

  if (virtualized) {
    return (
      <VList
        role='region'
        aria-label='Scrollable system notifications'
        tabIndex={0}
        style={{height: viewportHeight, width: '100%'}}
      >
        {notifications.map((notification) => (
          <Box key={notification.id} sx={{px: 1, py: 0.5}}>
            <SystemNotification notification={notification} />
          </Box>
        ))}
      </VList>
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
