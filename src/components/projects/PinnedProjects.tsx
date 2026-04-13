import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedProject, {PinnedProjectProps} from './PinnedProject'

/**
 * A reusable component that displays pinned projects.
 */
export default function PinnedProjects() {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedProjectProps>('projects.pinned')

  const handleClearPinned = () => {
    pinned.forEach((item) => togglePinned(item))
  }

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      onClearAll={handleClearPinned}
      itemLabel='projects'
      renderItem={(item) => <PinnedProject {...item} />}
    />
  )
}
