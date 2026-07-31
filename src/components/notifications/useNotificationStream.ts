import {useEffect} from 'react'

import {consumeSseEventStream} from '../../utils/sse'

const RECONNECT_DELAY_MS = 1_000
const MAX_RECONNECT_DELAY_MS = 30_000

export type ServerNotification = {
  id: string
  source: 'user' | 'system'
  type: string
  created_at: string
  actor_user_id?: string
  data: Record<string, unknown>
}

type Stream = (url: string, init?: RequestInit) => Promise<Response>

type UseNotificationStreamOptions = {
  onNotifications: (notifications: ServerNotification[]) => void
  onError: () => void
}

/**
 * Connects to the notification event stream and reconnects with exponential
 * backoff until the consumer unmounts.
 */
export function useNotificationStream(
  stream: Stream,
  {onNotifications, onError}: UseNotificationStreamOptions,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let retryAttempt = 0

    const isActive = () => !controller.signal.aborted
    const reconnect = () => {
      if (!isActive() || retryTimer) return
      const delay = Math.min(
        RECONNECT_DELAY_MS * 2 ** retryAttempt,
        MAX_RECONNECT_DELAY_MS,
      )
      retryAttempt += 1
      retryTimer = setTimeout(() => {
        retryTimer = undefined
        if (isActive()) connect()
      }, delay)
    }
    const connect = () => {
      stream('notifications?source=all', {
        headers: {Accept: 'text/event-stream'},
        signal: controller.signal,
      })
        .then(async (response) => {
          // The notification endpoint is not available on all deployments yet.
          // Treat 404 as an unavailable optional feature, not as a user-visible
          // stream error, and do not retry until the hook is re-enabled.
          if (response.status === 404) {
            return
          }
          if (response.status === 401) {
            onError()
            return
          }
          if (!response.ok || !response.body) {
            throw new Error('Notification stream failed')
          }
          await consumeSseEventStream(response.body, (message) => {
            if (!isActive()) return

            const payload = JSON.parse(message.data) as {
              notifications?: ServerNotification[]
            }
            if (Array.isArray(payload.notifications)) {
              retryAttempt = 0
              onNotifications(payload.notifications)
            }
          })
          if (isActive()) reconnect()
        })
        .catch(() => {
          if (!isActive()) return
          onError()
          reconnect()
        })
    }

    connect()
    return () => {
      if (retryTimer) clearTimeout(retryTimer)
      controller.abort()
    }
  }, [enabled, onError, onNotifications, stream])
}
