import PinnedItems, {PinnedItemsVariant} from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedAction, {PinnedActionProps} from './PinnedAction'

/**
 * A reusable component that displays pinned actions.
 */
export default function PinnedActions({
  onSelect,
  variant = 'page',
}: {
  onSelect?: (props: PinnedActionProps) => void
  variant?: PinnedItemsVariant
}) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedActionProps>('actions.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      variant={variant}
      itemLabel='actions'
      renderItem={(item) => (
        <PinnedAction
          {...item}
          onClick={onSelect}
          disableIcon={variant === 'menu'}
        />
      )}
    />
  )
}
