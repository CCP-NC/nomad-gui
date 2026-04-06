import {IconButton, Tooltip} from '@mui/material'

import {PinIcon} from '../../components/misc/icons'

export function ProjectPinAction({
  pinned,
  onPin,
}: {
  pinned?: boolean
  onPin?: () => void
}) {
  return (
    <Tooltip title={pinned ? 'Unpin project' : 'Pin project'}>
      <IconButton
        size='small'
        aria-label='Pin'
        color={pinned ? 'primary' : 'default'}
        onClick={() => onPin?.()}
      >
        <PinIcon />
      </IconButton>
    </Tooltip>
  )
}
