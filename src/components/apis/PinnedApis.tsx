import PinnedItems, {PinnedItemsVariant} from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import ApiItem, {PinnedApiProps} from './PinnedApi'

/**
 * A reusable component that displays pinned APIs.
 */
export default function PinnedApis({
  variant = 'page',
}: {variant?: PinnedItemsVariant} = {}) {
  const [pinned, togglePinned, setPinned] =
    useUserStoragePinned<PinnedApiProps>('apis.pinned')

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onReorder={setPinned}
      variant={variant}
      itemLabel='APIs'
      renderItem={(item) => (
        <ApiItem {...item} disableIcon={variant === 'menu'} />
      )}
    />
  )
}
