import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedSchema, {PinnedSchemaProps} from './PinnedSchema'

/**
 * A reusable component that displays pinned schemas.
 */
export default function PinnedSchemas({
  onSelect,
}: {
  onSelect?: (props: PinnedSchemaProps) => void
}) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedSchemaProps>('schemas.pinned')

  const handleClearPinned = () => {
    pinned.forEach((item) => togglePinned(item))
  }

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      onClearAll={handleClearPinned}
      itemLabel='schemas'
      renderItem={(item) => <PinnedSchema {...item} onClick={onSelect} />}
    />
  )
}
