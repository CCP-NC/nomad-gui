import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

import useApi from '../../api/useApi'
import useAuth from '../../hooks/useAuth'
import {
  type ServerNotification,
  useNotificationStream,
} from './useNotificationStream'

export type NotificationsSnapshot = {
  notifications: ServerNotification[]
  isLoading: boolean
  isError: boolean
}

const initialSnapshot: NotificationsSnapshot = {
  notifications: [],
  isLoading: true,
  isError: false,
}
const NotificationsContext =
  createContext<NotificationsSnapshot>(initialSnapshot)
export function NotificationsProvider({children}: {children: ReactNode}) {
  const api = useApi()
  const {user, isLoading: isAuthLoading, isAuthenticated} = useAuth()
  const [snapshot, setSnapshot] =
    useState<NotificationsSnapshot>(initialSnapshot)
  const stream = api.stream
  const notificationsEnabled =
    !isAuthLoading && isAuthenticated && Boolean(user)

  const handleNotifications = useCallback(
    (notifications: ServerNotification[]) => {
      setSnapshot({notifications, isLoading: false, isError: false})
    },
    [],
  )
  const handleError = useCallback(() => {
    setSnapshot((previous) => ({
      ...previous,
      isLoading: false,
      isError: true,
    }))
  }, [])
  useEffect(() => {
    setSnapshot(
      notificationsEnabled
        ? initialSnapshot
        : {...initialSnapshot, isLoading: false},
    )
  }, [notificationsEnabled, stream])
  useNotificationStream(
    stream,
    {
      onNotifications: handleNotifications,
      onError: handleError,
    },
    notificationsEnabled,
  )

  return (
    <NotificationsContext.Provider value={snapshot}>
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationsContext)
}
