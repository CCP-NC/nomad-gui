import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedAppItem, {PinnedAppProps} from './PinnedApp'

type PinnedAppsProps = {
  reservedSlots?: number
}

/**
 * A reusable component that displays pinned apps.
 */
export default function PinnedApps({reservedSlots}: PinnedAppsProps) {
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
      reservedSlots={reservedSlots}
      renderItem={(item) => <PinnedAppItem {...item} />}
    />
  )
}
