import {Stack} from '@mui/material'

import {EmptyNotifications} from './EmptyNotifications'
import SystemNotification, {SystemNotificationItem} from './SystemNotification'

export type SystemNotificationsProps = {
  notifications: SystemNotificationItem[]
  seenIds: string[]
  /**
   * When provided, each alert renders a close button that invokes this
   * callback with the notification id.
   */
  onMarkAsSeen?: (id: string) => void
  /**
   * When true, hides notifications whose id is in `seenIds`. When false,
   * shows the full list regardless of seen state.
   */
  disableSeen?: boolean
  /**
   * When true, renders nothing instead of the "No system notifications"
   * placeholder when the list is empty.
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
  seenIds,
  onMarkAsSeen,
  disableSeen = false,
  disablePlaceholder = false,
}: SystemNotificationsProps) {
  const activeNotifications = disableSeen
    ? notifications.filter((n) => !seenIds.includes(n.id))
    : notifications

  if (!activeNotifications?.length) {
    if (disablePlaceholder) return null
    return <EmptyNotifications label='No system notifications' />
  }

  return (
    <Stack
      spacing={1}
      sx={{p: 1}}
      role='region'
      aria-label='System notifications'
    >
      {activeNotifications.map((n) => (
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
