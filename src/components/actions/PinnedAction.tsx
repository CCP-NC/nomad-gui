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
}: PinnedActionProps & {onClick?: (props: PinnedActionProps) => void}) {
  return (
    <ListItemContent onClick={() => onClick?.({id, title})}>
      <>
        <ListItemIcon sx={{minWidth: 'auto'}}>
          <ActionsIcon fontSize='small' color='primary' />
        </ListItemIcon>
        <ListItemText
          primary={
            <Typography
              variant='body2'
              sx={{
                fontWeight: 700,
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
