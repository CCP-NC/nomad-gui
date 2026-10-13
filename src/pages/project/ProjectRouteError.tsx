import {ErrorComponentProps, useParams} from '@tanstack/react-router'
import {useEffect, useState} from 'react'

import {ApiError} from '../../api/ApiProvider'
import {ProjectIcon} from '../../components/misc/icons'
import {PinnedProjectProps} from '../../components/projects/PinnedProject'
import RouterError from '../../components/routing/RouterError'
import RouterMessage from '../../components/routing/RouterMessage'
import {usePruneLocalItem} from '../../components/userStorage/usePruneLocalItem'
import {useUserStoragePinned} from '../../components/userStorage/useUserStoragePinned'

const PROJECTS_PINNED_PATH = 'projects.pinned'
const PROJECTS_RECENT_PATH = 'projects.recent'

/**
 * Thrown by the project layout loader when the upload is gone (graph
 * `NOTFOUND`). Distinct from other 404s under the project route (missing
 * files, etc.) so those do not unpin a still-valid project.
 */
export class ProjectNotFoundError extends ApiError {
  readonly isProjectNotFound = true

  constructor() {
    super('Not found', 404)
    this.name = 'ProjectNotFoundError'
  }
}

export function isProjectNotFoundError(error: Error): boolean {
  return (
    error instanceof ProjectNotFoundError ||
    error.name === 'ProjectNotFoundError' ||
    (error as ProjectNotFoundError).isProjectNotFound === true
  )
}

export function ProjectNotFound({projectId}: {projectId: string}) {
  const [pinned] =
    useUserStoragePinned<PinnedProjectProps>(PROJECTS_PINNED_PATH)
  const prune = usePruneLocalItem(PROJECTS_PINNED_PATH, PROJECTS_RECENT_PATH)
  const [wasPinned] = useState(() =>
    pinned.some((item) => item.id === projectId),
  )

  useEffect(() => {
    prune(projectId)
  }, [projectId, prune])

  return (
    <RouterMessage
      title='Project not found'
      message={
        wasPinned
          ? 'This project no longer exists. It was removed from your pinned projects.'
          : 'This project no longer exists.'
      }
      icon={<ProjectIcon sx={{fontSize: '2.5rem'}} />}
    />
  )
}

/**
 * Error UI for `/projects/$projectId`. Confirmed project 404s drop the local
 * pin; 401/403 and any other error are left to `RouterError` so lost access
 * does not silently remove the shortcut.
 */
export default function ProjectRouteError({
  error,
}: Pick<ErrorComponentProps, 'error'>) {
  const {projectId} = useParams({strict: false})

  if (isProjectNotFoundError(error as Error) && projectId) {
    return <ProjectNotFound projectId={projectId} />
  }

  return <RouterError error={error} />
}
