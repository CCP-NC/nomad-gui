import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedProject, {PinnedProjectProps} from './PinnedProject'

type PinnedProjectsProps = {
  reservedSlots?: number
}

/**
 * A reusable component that displays pinned projects.
 */
export default function PinnedProjects({reservedSlots}: PinnedProjectsProps) {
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
      reservedSlots={reservedSlots}
      renderItem={(item) => <PinnedProject {...item} />}
    />
  )
}
