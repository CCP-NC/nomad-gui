import {ListItemIcon, ListItemText, Typography} from '@mui/material'

import ListItemContent from '../list/ListItemContent'
import {ProjectIcon} from '../misc/icons'

export type PinnedSchemaProps = {
  id: string
  title?: string
}

/**
 * Component for displaying a pinned schema.
 */
export default function PinnedSchema({
  id,
  title,
  onClick,
  disableIcon = false,
}: PinnedSchemaProps & {
  onClick?: (props: PinnedSchemaProps) => void
  /**
   * Hides the icon, e.g. when the surrounding context already identifies the
   * type of the item.
   */
  disableIcon?: boolean
}) {
  return (
    <ListItemContent onClick={() => onClick?.({id, title})}>
      {!disableIcon && (
        <ListItemIcon sx={{minWidth: 'auto'}}>
          <ProjectIcon fontSize='small' color='primary' />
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
    </ListItemContent>
  )
}
