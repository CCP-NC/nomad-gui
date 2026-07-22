import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedDashboard, {PinnedDashboardProps} from './PinnedDashboard'

export default function PinnedDashboards() {
  const [pinned, togglePinned] =
    useUserStoragePinned<PinnedDashboardProps>('dashboards.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      itemLabel='Dashboards'
      renderItem={(item) => <PinnedDashboard {...item} />}
    />
  )
}
