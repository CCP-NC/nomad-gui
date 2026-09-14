import {useUserStorage} from '../userStorage/useUserStorage'
import {toProjectProcessUserNotification} from './ProjectProcessNotification'
import {toOwnershipUserNotification} from './OwnershipNotification'
import {UserNotification, UserNotifications} from './UserNotifications'
import {useNotifications} from './useNotifications'

export function useUserNotifications(): {
  notifications: UserNotifications
  allNotifications: UserNotifications
  seenIds: string[]
  markAsSeen: (id: string) => void
} {
  const {notifications: serverItems, isLoading, isError} = useNotifications()
  const [seen, setSeen] = useUserStorage<string[]>('user_notifications.seen')

  const items = serverItems.flatMap((notification) => {
    let item: UserNotification | undefined = undefined
    if (
      notification.source == 'user' &&
      notification.type == 'ownership_transfer'
    ) {
      item = toOwnershipUserNotification(notification)
    } else if (
      notification.source == 'user' &&
      notification.type == 'upload_process'
    ) {
      item = toProjectProcessUserNotification(notification)
    }
    return item ? [item] : []
  })
  const seenIds = seen ?? []
  const seenSet = new Set(seenIds)
  const allNotifications = {items, isLoading, isError}
  const notifications = {
    items: items.filter((item) => !seenSet.has(item.id)),
    isLoading,
    isError,
  }

  function markAsSeen(id: string) {
    setSeen((prev) => (prev?.includes(id) ? prev : [...(prev ?? []), id]))
  }
  return {notifications, allNotifications, seenIds, markAsSeen}
}
