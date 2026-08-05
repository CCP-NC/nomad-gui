import PinnedItems, {PinnedItemsVariant} from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedAppItem, {PinnedAppProps} from './PinnedApp'

type PinnedAppsProps = {
  reservedSlots?: number
  variant?: PinnedItemsVariant
}

/**
 * A reusable component that displays pinned apps.
 */
export default function PinnedApps({
  reservedSlots,
  variant = 'page',
}: PinnedAppsProps) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedAppProps>('apps.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      variant={variant}
      itemLabel='apps'
      reservedSlots={reservedSlots}
      renderItem={(item) => (
        <PinnedAppItem {...item} disableIcon={variant === 'menu'} />
      )}
    />
  )
}
