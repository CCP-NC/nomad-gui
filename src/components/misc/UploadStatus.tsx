import {Tooltip} from '@mui/material'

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
  published?: boolean
  with_embargo?: boolean
  variant?: 'default' | 'icon'
  isReviewer?: boolean
  isCoauthor?: boolean
  isVisibleForAll?: boolean
  shared?: boolean
  isMainAuthor?: boolean
  hasUser?: boolean
}

export default function UploadStatus({
  published,
  with_embargo,
  variant = 'default',
  isReviewer,
  isCoauthor,
  isVisibleForAll,
  shared,
  isMainAuthor,
  hasUser,
}: UploadStatusProps) {
  const statusProps = {variant} as StatusProps

  let tooltip = ''

  if (
    (!published || (published && with_embargo)) &&
    (isMainAuthor || isCoauthor)
  ) {
    statusProps.firstLabel = 'editable'
    statusProps.firstColor = 'success'
    statusProps.firstIcon = <EditIcon fontSize='small' />
  } else {
    statusProps.firstLabel = 'read-only'
    statusProps.firstColor = 'default'
    statusProps.firstIcon = <LockIcon fontSize='small' />
  }

  if (published) {
    if (with_embargo) {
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
        tooltip = hasUser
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
