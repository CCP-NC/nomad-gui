import PinnedItems from '../navigation/PinnedItems'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import ApiItem, {PinnedApiProps} from './PinnedApi'

/**
 * A reusable component that displays pinned APIs.
 */
export default function PinnedApis() {
  const [pinned, togglePinned] =
    useUserStoragePinned<PinnedApiProps>('apis.pinned')

  const handleClearPinned = () => {
    pinned.forEach((item) => togglePinned(item))
  }

  return (
    <PinnedItems
      items={pinned}
      onUnpin={togglePinned}
      onClearAll={handleClearPinned}
      itemLabel='APIs'
      renderItem={(item) => <ApiItem {...item} />}
    />
  )
}
