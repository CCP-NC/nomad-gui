import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedDashboard, {PinnedDashboardProps} from './PinnedDashboard'

export default function PinnedDashboards() {
  const [pinned, togglePinned] =
    useUserStoragePinned<PinnedDashboardProps>('dashboards.pinned')

  const handleClearPinned = () => {
    pinned.forEach((item) => togglePinned(item))
  }

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onClearAll={handleClearPinned}
      itemLabel='Dashboards'
      renderItem={(item) => <PinnedDashboard {...item} />}
    />
  )
}
