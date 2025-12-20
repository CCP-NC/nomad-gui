import {useQuery} from '@tanstack/react-query'
import {useParams} from '@tanstack/react-router'

import {UserResponse} from '../models/graphResponseModels'
import useEntry from '../pages/entry/EntryContext'
import {getProjectQuery} from '../queries/queries'
import {assert} from '../utils/utils'
import useApi from './useApi'
import useAuth from './useAuth'

/**
 * A hook that provides information about the current user's permissions
 * to read and write data.
 *
 * Considers entry authors, reviewers, and respective groups, publish, and
 * processing status.
 */
export default function usePermissions() {
  const {user} = useAuth()
  const api = useApi()
  const {index} = useEntry()
  const {projectId} = useParams({strict: false})
  const {data: project} = useQuery({
    ...getProjectQuery(api!, projectId ?? ''),
    enabled: !!projectId,
  })

  const {
    viewers,
    viewer_groups,
    writers,
    writer_groups,
    process_running,
    published,
    with_embargo,
  } = index || project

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
      (viewers as UserResponse[]).map((u) => u.user_id).includes(userId),
    // TODO viewer groups
    canWrite:
      !process_running &&
      !published &&
      (writers as UserResponse[]).map((u) => u.user_id).includes(userId),
    // TODO writer groups
  }
}
