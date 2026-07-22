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

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      itemLabel='schemas'
      renderItem={(item) => <PinnedSchema {...item} onClick={onSelect} />}
    />
  )
}
