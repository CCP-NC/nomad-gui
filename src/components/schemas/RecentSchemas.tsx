import RecentItems, {RecentItemProps} from '../navigation/RecentItems'
import useRecent from '../userStorage/useUserStorageRecent'
import PinnedSchema from './PinnedSchema'

/**
 * Displays recently used schemas.
 */
export default function RecentSchemas({
  onSelect,
}: {
  onSelect?: (props: {id: string; title?: string}) => void
}) {
  const {
    recent,
    remove: removeRecent,
    reset: clearRecent,
  } = useRecent<RecentItemProps>('schemas.recent')

  return (
    <RecentItems
      items={recent}
      onRemove={removeRecent}
      onClear={clearRecent}
      itemLabel='schemas'
      renderItem={(item) => (
        <PinnedSchema id={item.id} title={item.title} onClick={onSelect} />
      )}
    />
  )
}
