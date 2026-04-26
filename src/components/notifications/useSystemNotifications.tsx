import {Link} from '@mui/material'
import {useCallback, useMemo} from 'react'

import config from '../../config'
import {useLocalStorage} from '../localStorage/useLocalStorage'
import {SystemNotificationItem} from './SystemNotification'

const termsOfServiceURL = config?.oasis?.terms_of_service_url

/**
 * Hard-coded list of system-wide notifications. Append new entries here to
 * broadcast a message to every user until they dismiss it.
 */
export const systemNotifications: SystemNotificationItem[] = [
  {
    id: 'cookies-consent',
    severity: 'info',
    message: (
      <span>
        NOMAD only uses cookies that are strictly necessary for this sites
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
  const [seen, setSeen] = useLocalStorage<string[]>('system_notifications.seen')

  const seenIds = useMemo(() => seen ?? [], [seen])

  const notifications = useMemo(
    () => systemNotifications.filter((n) => !seenIds.includes(n.id)),
    [seenIds],
  )

  const markAsSeen = useCallback(
    (id: string) => {
      setSeen((prev) => {
        const arr = prev ?? []
        if (arr.includes(id)) return arr
        return [...arr, id]
      })
    },
    [setSeen],
  )

  return {
    notifications,
    allNotifications: systemNotifications,
    seenIds,
    markAsSeen,
  }
}
