import PinnedItems, {PinnedItemsVariant} from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import NorthToolListItem, {PinnedNorthToolProps} from './NorthToolListItem'

/**
 * A reusable component that displays pinned NORTH tools.
 */
export default function PinnedNORTHTools({
  variant = 'page',
}: {variant?: PinnedItemsVariant} = {}) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedNorthToolProps>('north.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      variant={variant}
      itemLabel='tools'
      renderItem={(item) => (
        <NorthToolListItem {...item} disableIcon={variant === 'menu'} />
      )}
    />
  )
}
