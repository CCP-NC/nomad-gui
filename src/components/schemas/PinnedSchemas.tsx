import PinnedItems, {PinnedItemsVariant} from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import PinnedSchema, {PinnedSchemaProps} from './PinnedSchema'

/**
 * A reusable component that displays pinned schemas.
 */
export default function PinnedSchemas({
  onSelect,
  variant = 'page',
}: {
  onSelect?: (props: PinnedSchemaProps) => void
  variant?: PinnedItemsVariant
}) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedSchemaProps>('schemas.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      variant={variant}
      itemLabel='schemas'
      renderItem={(item) => (
        <PinnedSchema
          {...item}
          onClick={onSelect}
          disableIcon={variant === 'menu'}
        />
      )}
    />
  )
}
