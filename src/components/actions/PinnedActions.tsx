import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedAction, {PinnedActionProps} from './PinnedAction'

/**
 * A reusable component that displays pinned actions.
 */
export default function PinnedSchemas({
  onSelect,
}: {
  onSelect?: (props: PinnedActionProps) => void
}) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedActionProps>('actions.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      itemLabel='actions'
      renderItem={(item) => <PinnedAction {...item} onClick={onSelect} />}
    />
  )
}
