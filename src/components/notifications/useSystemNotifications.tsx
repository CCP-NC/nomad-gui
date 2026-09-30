import {Link} from '@mui/material'

import config from '../../config'
import {useLocalStorage} from '../localStorage/useLocalStorage'
import {SystemNotificationItem} from './SystemNotification'
import {useNotifications} from './useNotifications'

const termsOfServiceURL = config?.oasis?.terms_of_service_url

/**
 * Transitional client-side fallback for system-wide notifications. Keep this
 * list only until system notifications are supplied by the notification API.
 */
export const systemNotifications: SystemNotificationItem[] = [
  {
    id: 'cookies-consent',
    severity: 'info',
    message: (
      <span>
        NOMAD only uses cookies that are strictly necessary for this site's
        functionality. No tracking or marketing cookies are used.&nbsp;
        {termsOfServiceURL && (
          <>
            By using this site you agree to our{' '}
            <Link
              sx={{
                color: 'inherit',
                textDecoration: 'underline',
                fontWeight: 600,
              }}
              href={termsOfServiceURL}
              title='terms of service'
            >
              terms of service
            </Link>
            .
          </>
        )}
      </span>
    ),
  },
]

/**
 * Returns the system notifications along with read state and a `markAsSeen`
 * function that persists the dismissal in user storage.
 *
 * - `notifications` contains only unread items and drives the inline alerts
 *   at the top of the page.
 * - `allNotifications` is the full hard-coded list and is used to build the
 *   archive view inside the notifications menu.
 * - `seenIds` is exposed so consumers can compute read/unread state
 *   themselves (e.g. for a future bell badge).
 */
export function useSystemNotifications(): {
  notifications: SystemNotificationItem[]
  allNotifications: SystemNotificationItem[]
  seenIds: string[]
  markAsSeen: (id: string) => void
} {
  const {notifications: serverNotifications} = useNotifications()
  const [seen, setSeen] = useLocalStorage<string[]>('system_notifications.seen')

  const seenIds = seen ?? []

  const apiSystemNotifications = serverNotifications.flatMap((notification) => {
    const {severity, message} = notification.data
    if (
      notification.source !== 'system' ||
      (severity !== 'error' &&
        severity !== 'info' &&
        severity !== 'success' &&
        severity !== 'warning') ||
      typeof message !== 'string'
    ) {
      return []
    }
    return [{id: notification.id, severity, message}]
  }) as SystemNotificationItem[]

  const allNotifications = apiSystemNotifications.length
    ? [...systemNotifications, ...apiSystemNotifications]
    : systemNotifications

  const notifications = allNotifications.filter((n) => !seenIds.includes(n.id))

  const markAsSeen = (id: string) => {
    setSeen((prev) => {
      const arr = prev ?? []
      if (arr.includes(id)) return arr
      return [...arr, id]
    })
  }

  return {
    notifications,
    allNotifications,
    seenIds,
    markAsSeen,
  }
}
