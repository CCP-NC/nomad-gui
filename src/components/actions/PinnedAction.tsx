import {ListItemIcon, ListItemText, Typography} from '@mui/material'

import ListItemContent from '../list/ListItemContent'
import {ActionsIcon} from '../misc/icons'

export type PinnedActionProps = {
  id: string
  title: string
}

/**
 * Component for displaying a pinned action.
 */
export default function PinnedAction({
  id,
  title,
  onClick,
  disableIcon = false,
}: PinnedActionProps & {
  onClick?: (props: PinnedActionProps) => void
  /**
   * Hides the icon, e.g. when the surrounding context already identifies the
   * type of the item.
   */
  disableIcon?: boolean
}) {
  return (
    <ListItemContent onClick={() => onClick?.({id, title})}>
      <>
        {!disableIcon && (
          <ListItemIcon sx={{minWidth: 'auto'}}>
            <ActionsIcon fontSize='small' color='primary' />
          </ListItemIcon>
        )}
        <ListItemText
          primary={
            <Typography
              variant='body2'
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </Typography>
          }
        />
      </>
    </ListItemContent>
  )
}
