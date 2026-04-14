import {Tooltip} from '@mui/material'

import useAuth from '../../hooks/useAuth'
import {isUploadVisibleForAll} from '../../legacy/utils'
import {
  Coauthors,
  UploadResponse as ProjectResponse,
} from '../../models/graphResponseModels'
import Status, {StatusProps} from './Status'
import {
  EditIcon,
  GroupIcon,
  LockIcon,
  PersonIcon,
  PrivacyTipIcon,
  PublicIcon,
} from './icons'

export type UploadStatusProps = {
  data: Partial<
    Pick<
      ProjectResponse,
      | 'published'
      | 'with_embargo'
      | 'writers'
      | 'viewers'
      | 'main_author'
      | 'coauthors'
      | 'reviewers'
      | 'viewer_groups'
    > & {
      authors: Coauthors
    }
  >
  variant?: 'default' | 'icon'
}

export default function UploadStatus({
  data,
  variant = 'default',
}: UploadStatusProps) {
  const {user} = useAuth()

  const coauthors =
    data.coauthors || (data.authors || []).map((author) => author.user_id)

  const reviewers =
    data.reviewers || (data.viewers || []).map((viewer) => viewer.user_id)

  const isReviewer = user && reviewers.includes(user.profile?.sub)

  const isCoauthor = user && coauthors.includes(user.profile?.sub)

  const isVisibleForAll = isUploadVisibleForAll(data)
  const shared = coauthors.length > 0 || reviewers.length > 0
  const isMainAuthor = user && data.main_author?.user_id === user.profile?.sub

  const statusProps = {variant} as StatusProps

  let tooltip = ''

  if (isMainAuthor || isCoauthor || isReviewer) {
    statusProps.firstLabel = 'editable'
    statusProps.firstColor = 'success'
    statusProps.firstIcon = <EditIcon fontSize='small' />
  } else {
    statusProps.firstLabel = 'read-only'
    statusProps.firstColor = 'default'
    statusProps.firstIcon = <LockIcon fontSize='small' />
  }

  if (data.published) {
    if (data.with_embargo) {
      statusProps.secondLabel = 'embargoed'
      statusProps.secondColor = 'warning'
      statusProps.secondIcon = <PrivacyTipIcon fontSize='small' />

      if (isMainAuthor || isCoauthor || isReviewer) {
        if (isMainAuthor) {
          tooltip =
            'Published with embargo by you and only accessible by you, coauthors and reviewers'
        } else if (isCoauthor) {
          tooltip = 'Published with embargo and accessible by you as a coauthor'
        } else if (isReviewer) {
          tooltip = 'Published with embargo and accessible by you as a reviewer'
        } else {
          tooltip = 'Published with embargo and accessible by you as a viewer'
        }
      } else {
        tooltip = user
          ? 'Published with embargo and not accessible by you'
          : 'Published with embargo and might become accessible after login'
      }
    } else {
      statusProps.secondLabel = 'published'
      statusProps.secondColor = 'success'
      statusProps.secondIcon = <PublicIcon fontSize='small' />
      tooltip = 'Published and accessible by everyone'
    }
  } else {
    if (isVisibleForAll) {
      statusProps.secondIcon = <PublicIcon fontSize='small' />
      statusProps.secondLabel = 'visible'
      statusProps.secondColor = 'success'
      tooltip = 'Unpublished but accessible by everyone'
    } else if (shared) {
      if (isMainAuthor || isCoauthor || isReviewer) {
        statusProps.secondIcon = <GroupIcon fontSize='small' />
        statusProps.secondLabel = 'shared'
        statusProps.secondColor = 'primary'

        if (isMainAuthor) {
          tooltip = 'Unpublished, accessible by you, coauthors and reviewers'
        } else if (isCoauthor) {
          tooltip = 'Unpublished, accessible by you as a coauthor/writer'
        } else if (isReviewer) {
          tooltip = 'Unpublished, accessible by you as a reviewer'
        } else {
          tooltip = 'Unpublished, accessible by you as a viewer'
        }
      } else {
        statusProps.secondIcon = <PersonIcon fontSize='small' />
        statusProps.secondLabel = 'private'
        statusProps.secondColor = 'default'
        tooltip = 'Unpublished and not accessible by you'
      }
    } else {
      if (isMainAuthor) {
        statusProps.secondIcon = <PersonIcon fontSize='small' />
      } else {
        statusProps.secondIcon = <PersonIcon fontSize='small' />
      }
      statusProps.secondLabel = 'private'
      statusProps.secondColor = 'default'
      tooltip = isMainAuthor ? 'Unpublished, only accessible by you' : 'Private'
    }
  }

  if (variant == 'default') {
    return (
      <Tooltip title={tooltip}>
        <span>
          <Status {...statusProps} />
        </span>
      </Tooltip>
    )
  } else {
    statusProps.firstLabel = tooltip
    statusProps.secondLabel = tooltip
  }

  return (
    <Tooltip title={tooltip}>
      <span>
        <Status {...statusProps} />
      </span>
    </Tooltip>
  )
}
