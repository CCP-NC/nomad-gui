import {useUserStorage} from '../userStorage/useUserStorage'
import {useOwnershipNotifications} from './useOwnershipNotifications'
import {UserNotifications} from './UserNotifications'

/**
 * Aggregates all user notification sources and returns a single merged
 * result. Add new notification sources here as the application grows.
 *
 * Mirrors the shape of `useSystemNotifications` so both hooks can be called
 * symmetrically inside `NotificationsMenu`.
 */
export function useUserNotifications(): {
  notifications: UserNotifications
  allNotifications: UserNotifications
  seenIds: string[]
  markAsSeen: (id: string) => void
} {
  const ownership = useOwnershipNotifications()
  const [seen, setSeen] = useUserStorage<string[]>('user_notifications.seen')

  const seenIds = seen ?? []
  const sources: UserNotifications[] = [
    ownership,
    // Add future user notification sources here, e.g. workflow, comments, etc.
  ]
  const allItems = sources.flatMap((source) => source.items)
  const seenSet = new Set(seenIds)
  const unreadItems = allItems.filter((item) => !seenSet.has(item.id))
  const isLoading = sources.some((source) => source.isLoading)
  const isError = sources.some((source) => source.isError)

  const notifications: UserNotifications = {
    items: unreadItems,
    isLoading,
    isError,
  }
  const allNotifications: UserNotifications = {
    items: allItems,
    isLoading,
    isError,
  }

  function markAsSeen(id: string) {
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
