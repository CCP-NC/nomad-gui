import {Alert, AlertColor} from '@mui/material'
import {ReactNode} from 'react'

export type SystemNotificationItem = {
  /**
   * Stable identifier used to track whether the notification has been seen.
   * Changing this value will resurface the notification for every user.
   */
  id: string
  /**
   * Severity controls the MUI Alert color. Use `warning` or `error` for
   * time-critical messages (e.g. imminent downtime) and `info` for general
   * announcements.
   */
  severity: AlertColor
  /**
   * Body of the notification. Accepts any ReactNode so that links and
   * formatting can be embedded.
   */
  message: ReactNode
}

export type SystemNotificationProps = {
  notification: SystemNotificationItem
  /**
   * When provided, the alert renders the built-in close button and invokes
   * this callback when clicked. Omit to render the notification as read-only
   * (useful for the archive view of already-dismissed notifications).
   */
  onClose?: () => void
}

/**
 * Renders a single system notification using the shared styling of the
 * top-of-page alerts.
 */
export function SystemNotification({
  notification,
  onClose,
}: SystemNotificationProps) {
  return (
    <Alert severity={notification.severity} variant='filled' onClose={onClose}>
      {notification.message}
    </Alert>
  )
}

export default SystemNotification
