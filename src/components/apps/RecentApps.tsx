import {AppIcon} from '../misc/icons'
import RecentItems, {
  RecentItem,
  RecentItemProps,
} from '../navigation/RecentItems'
import useRecent from '../userStorage/useUserStorageRecent'

type RecentAppsProps = {
  reservedSlots?: number
}

/**
 * Displays recently visited apps.
 */
export default function RecentApps({reservedSlots}: RecentAppsProps) {
  const {
    recent,
    remove: removeRecent,
    reset: clearRecent,
  } = useRecent<RecentItemProps>('apps.recent')

  return (
    <RecentItems
      items={recent}
      onRemove={removeRecent}
      onClear={clearRecent}
      itemLabel='apps'
      reservedSlots={reservedSlots}
      renderItem={(item) => (
        <RecentItem icon={<AppIcon fontSize='small' />} {...item} />
      )}
    />
  )
}
