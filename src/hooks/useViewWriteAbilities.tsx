import {useAvailableRouteData} from '../components/routing/useRouteData'
import {appEntryRoute} from '../pages/apps/appsRoute'
import entryRoute from '../pages/entry/entryRoute'
import uploadRoute from '../pages/upload/uploadRoute'
import {assert} from '../utils/utils'
import useAuth from './useAuth'

/**
 * A hook that provides information about the current user's abilities
 * to read and write data.
 *
 * Considers upload authors, reviewers, and respective groups, publish, and
 * processing status. Works in the context of upload page, entry page (
 * within upload and search routes).
 */
export default function useViewWriteAbilities() {
  const {user} = useAuth()

  const uploadResponse = useAvailableRouteData(uploadRoute) || {}
  const entryResponse = useAvailableRouteData(entryRoute) || {}
  const appEntryResponse = useAvailableRouteData(appEntryRoute) || {
    metadata: {},
  }
  const data = {
    ...uploadResponse,
    ...entryResponse,
    ...appEntryResponse.metadata,
  }
  const {
    viewers,
    viewer_groups,
    writers,
    writer_groups,
    process_running,
    published,
    with_embargo,
  } = data

  if (!(writers && writer_groups && viewers && viewer_groups)) {
    return {
      canRead: false,
      canWrite: false,
    }
  }
  assert(
    published !== undefined && with_embargo !== undefined,
    'published data missing in route data',
  )
  const userId = user?.profile?.sub

  return {
    canRead:
      (published && !with_embargo) ||
      viewers.map((u) => u.user_id).includes(userId),
    // TODO viewer groups
    canWrite:
      !process_running &&
      !published &&
      writers.map((u) => u.user_id).includes(userId),
    // TODO writer groups
  }
}
