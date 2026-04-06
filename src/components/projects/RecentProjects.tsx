import {ProjectIcon} from '../misc/icons'
import RecentItems, {
  RecentItem,
  RecentItemProps,
} from '../navigation/RecentItems'
import useRecent from '../userStorage/useUserStorageRecent'

/**
 * Displays recently visited projects.
 */
export default function RecentProjects() {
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
      renderItem={(item) => (
        <RecentItem icon={<ProjectIcon fontSize='small' />} {...item} />
      )}
    />
  )
}
