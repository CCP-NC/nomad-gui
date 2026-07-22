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

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      itemLabel='apps'
      reservedSlots={reservedSlots}
      renderItem={(item) => <PinnedAppItem {...item} />}
    />
  )
}
