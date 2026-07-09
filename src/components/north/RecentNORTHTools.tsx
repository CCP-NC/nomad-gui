import RecentItems, {RecentItemProps} from '../navigation/RecentItems'
import {formatLastVisited} from '../navigation/common'
import useRecent from '../userStorage/useUserStorageRecent'
import NorthToolListItem from './NorthToolListItem'

/**
 * Displays recently visited NORTH tools.
 */
export default function RecentNORTHTools() {
  const {
    recent,
    remove: removeRecent,
    reset: clearRecent,
  } = useRecent<RecentItemProps>('north.recent')

  return (
    <RecentItems
      items={recent}
      onRemove={removeRecent}
      onClear={clearRecent}
      itemLabel='tools'
      renderItem={(item) => (
        <NorthToolListItem
          id={item.id}
          title={item.title}
          subtitle={formatLastVisited(item.lastVisited)}
        />
      )}
    />
  )
}
