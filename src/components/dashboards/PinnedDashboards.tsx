import PinnedItems, {PinnedItemsVariant} from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedDashboard, {PinnedDashboardProps} from './PinnedDashboard'

export default function PinnedDashboards({
  variant = 'page',
}: {variant?: PinnedItemsVariant} = {}) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedDashboardProps>('dashboards.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      variant={variant}
      itemLabel='Dashboards'
      renderItem={(item) => (
        <PinnedDashboard {...item} disableIcon={variant === 'menu'} />
      )}
    />
  )
}
