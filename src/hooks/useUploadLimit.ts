import {useQuery} from '@tanstack/react-query'

import {getUnpublishedProjectsCountOptions} from '../api/queries'
import useApi from '../api/useApi'
import config from '../config'

/**
 * Deterministically checks the unpublished-upload limit before a new project
 * is created, mirroring the server-side check in `POST /uploads` (and the
 * `servicesUploadLimit` check in the legacy GUI) instead of only reacting to
 * the resulting API error.
 */
export function useUploadLimit() {
  const api = useApi()
  const limit = config.services?.upload_limit
  const {data: unpublishedCount} = useQuery({
    ...getUnpublishedProjectsCountOptions(api),
    enabled: limit != null,
  })

  return {
    limit,
    unpublishedCount,
    isAtLimit: limit != null && (unpublishedCount ?? 0) >= limit,
  }
}
