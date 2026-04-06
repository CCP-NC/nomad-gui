import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedAppItem, {PinnedAppProps} from './PinnedApp'

/**
 * A reusable component that displays pinned apps.
 */
export default function PinnedApps() {
  const [pinned, togglePinned] =
    useUserStoragePinned<PinnedAppProps>('apps.pinned')

  const handleClearPinned = () => {
    pinned.forEach((item) => togglePinned(item))
  }

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onClearAll={handleClearPinned}
      itemLabel='apps'
      renderItem={(item) => <PinnedAppItem {...item} />}
    />
  )
}
