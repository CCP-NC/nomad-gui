import {ProjectIcon} from '../misc/icons'
import RecentItems, {
  RecentItem,
  RecentItemProps,
} from '../navigation/RecentItems'
import useRecent from '../userStorage/useUserStorageRecent'

type RecentProjectsProps = {
  reservedSlots?: number
}

/**
 * Displays recently visited projects.
 */
export default function RecentProjects({reservedSlots}: RecentProjectsProps) {
  const {
    recent,
    remove: removeRecent,
    reset: clearRecent,
  } = useRecent<RecentItemProps>('projects.recent')

  return (
    <RecentItems
      items={recent}
      onRemove={removeRecent}
      onClear={clearRecent}
      itemLabel='projects'
      reservedSlots={reservedSlots}
      renderItem={(item) => (
        <RecentItem
          icon={<ProjectIcon fontSize='small' />}
          placeholder='Unnamed Project'
          {...item}
        />
      )}
    />
  )
}
