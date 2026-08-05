import PinnedItems, {PinnedItemsVariant} from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedProject, {PinnedProjectProps} from './PinnedProject'

type PinnedProjectsProps = {
  reservedSlots?: number
  variant?: PinnedItemsVariant
}

/**
 * A reusable component that displays pinned projects.
 */
export default function PinnedProjects({
  reservedSlots,
  variant = 'page',
}: PinnedProjectsProps) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedProjectProps>('projects.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      variant={variant}
      itemLabel='projects'
      reservedSlots={reservedSlots}
      renderItem={(item) => (
        <PinnedProject {...item} disableIcon={variant === 'menu'} />
      )}
    />
  )
}
