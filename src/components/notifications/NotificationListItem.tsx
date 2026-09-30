import {Box, Divider, IconButton, Tooltip} from '@mui/material'
import {ReactNode} from 'react'

import {CloseIcon} from '../misc/icons'

export type NotificationListItemProps = {
  children: ReactNode
  onMarkAsSeen?: () => void
  divider?: boolean
}

/**
 * A single row in the notifications popover lists.
 */
export function NotificationListItem({
  children,
  onMarkAsSeen,
  divider = false,
}: NotificationListItemProps) {
  return (
    <Box>
      <Box sx={{display: 'flex', alignItems: 'flex-start'}}>
        <Box sx={{flexGrow: 1, minWidth: 0}}>{children}</Box>
        {onMarkAsSeen && (
          <Tooltip title='Mark as read'>
            <IconButton
              size='small'
              aria-label='Mark as read'
              onClick={onMarkAsSeen}
              sx={{mr: 1, mt: 1}}
            >
              <CloseIcon fontSize='small' />
            </IconButton>
          </Tooltip>
        )}
      </Box>
      {divider && <Divider />}
    </Box>
  )
}

export default NotificationListItem
