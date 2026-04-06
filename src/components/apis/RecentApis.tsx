import {ApiIcon} from '../misc/icons'
import RecentItems, {
  RecentItem,
  RecentItemProps,
} from '../navigation/RecentItems'
import useRecent from '../userStorage/useUserStorageRecent'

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
        <RecentItem icon={<ApiIcon fontSize='small' />} {...item} />
      )}
    />
  )
}
