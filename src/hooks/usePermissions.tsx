import {useQuery} from '@tanstack/react-query'
import {useParams} from '@tanstack/react-router'

import {getProjectQuery} from '../api/queries'
import useApi from '../api/useApi'
import {UserResponse} from '../models/graphResponseModels'
import useEntry from '../pages/entry/EntryContext'
import {assert} from '../utils/utils'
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
      !published &&
      (writers as UserResponse[]).map((u) => u.user_id).includes(userId),
    // TODO writer groups
  }
}
