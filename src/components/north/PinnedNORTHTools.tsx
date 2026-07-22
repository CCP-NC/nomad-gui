import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import NorthToolListItem, {PinnedNorthToolProps} from './NorthToolListItem'

/**
 * A reusable component that displays pinned NORTH tools.
 */
export default function PinnedNORTHTools() {
  const [pinned, togglePinned] =
    useUserStoragePinned<PinnedNorthToolProps>('north.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      itemLabel='tools'
      renderItem={(item) => <NorthToolListItem {...item} />}
    />
  )
}
