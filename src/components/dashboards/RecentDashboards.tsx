import {WebIcon} from '../misc/icons'
import RecentItems, {
  RecentItem,
  RecentItemProps,
} from '../navigation/RecentItems'
import useRecent from '../userStorage/useUserStorageRecent'

export default function RecentDashboards() {
  const {
    recent,
    remove: removeRecent,
    reset: clearRecent,
  } = useRecent<RecentItemProps>('dashboards.recent')

  return (
    <RecentItems
      items={recent}
      onRemove={removeRecent}
      onClear={clearRecent}
      itemLabel='Dashboards'
      renderItem={(item) => (
        <RecentItem icon={<WebIcon fontSize='small' />} {...item} />
      )}
    />
  )
}
