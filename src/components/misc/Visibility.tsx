import {UploadResponse} from '../../models/graphResponseModels'
import Status, {StatusProps} from './Status'
import {PrivateIcon, PublicIcon, SharedIcon} from './icons'

export type VisibilityProps = {
  upload: Pick<
    UploadResponse,
    'published' | 'with_embargo' | 'writers' | 'viewers'
  >
  variant?: 'default' | 'icon'
}

export default function Visibility({
  upload,
  variant = 'default',
}: VisibilityProps) {
  const isPublic = upload.published && !upload.with_embargo
  const isShared =
    upload?.writers?.length || 0 > 0 || upload?.viewers?.length || 0 > 0

  const statusProps = {variant} as StatusProps
  if (isPublic) {
    statusProps.label = 'published'
    statusProps.icon = <PublicIcon />
    statusProps.color = 'primary'
  } else if (isShared) {
    statusProps.label = 'shared'
    statusProps.icon = <SharedIcon />
    statusProps.color = 'default'
  } else {
    statusProps.label = 'private'
    statusProps.icon = <PrivateIcon />
    statusProps.color = 'default'
  }

  return <Status {...statusProps} />
}
