import RecentItems, {RecentItemProps} from '../navigation/RecentItems'
import {formatLastVisited} from '../navigation/common'
import useRecent from '../userStorage/useUserStorageRecent'
import PinnedApi from './PinnedApi'

/**
 * Displays recently visited APIs.
 */
export default function RecentApis() {
  const {
    recent,
    remove: removeRecent,
    reset: clearRecent,
  } = useRecent<RecentItemProps>('apis.recent')

  return (
    <RecentItems
      items={recent}
      onRemove={removeRecent}
      onClear={clearRecent}
      itemLabel='APIs'
      renderItem={(item) => (
        <PinnedApi
          id={item.id}
          title={item.title}
          subtitle={formatLastVisited(item.lastVisited)}
        />
      )}
    />
  )
}
