import {IconButton, Tooltip} from '@mui/material'

import {PinIcon} from '../../components/misc/icons'
import {useUserStorageEnabled} from '../../components/userStorage/useUserStorage'

export function ProjectPinAction({
  pinned,
  onPin,
}: {
  pinned?: boolean
  onPin?: () => void
}) {
  const enabled = useUserStorageEnabled()
  return (
    <Tooltip
      title={
        enabled
          ? pinned
            ? 'Unpin project'
            : 'Pin project'
          : 'Sign in to pin projects'
      }
    >
      <span>
        <IconButton
          size='small'
          aria-label='Pin'
          disabled={!enabled}
          color={pinned ? 'primary' : 'default'}
          onClick={() => onPin?.()}
        >
          <PinIcon />
        </IconButton>
      </span>
    </Tooltip>
  )
}
