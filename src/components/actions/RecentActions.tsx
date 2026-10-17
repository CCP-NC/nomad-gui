import {ActionsIcon} from '../misc/icons'
import RecentItems, {
  RecentItem,
  RecentItemProps,
} from '../navigation/RecentItems'
import useRecent from '../userStorage/useUserStorageRecent'

/**
 * Displays recently used actions.
 */
export default function RecentActions({
  onSelect,
}: {
  onSelect?: (props: {id: string; title?: string}) => void
}) {
  const {
    recent,
    remove: removeRecent,
    reset: clearRecent,
  } = useRecent<RecentItemProps>('actions.recent')

  return (
    <RecentItems
      items={recent}
      onRemove={removeRecent}
      onClear={clearRecent}
      itemLabel='actions'
      renderItem={(item) => (
        <RecentItem
          icon={<ActionsIcon fontSize='small' />}
          {...item}
          onClick={() => onSelect?.(item)}
        />
      )}
    />
  )
}
