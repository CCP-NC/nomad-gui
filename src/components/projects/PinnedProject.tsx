import {ListItemIcon, ListItemText, Typography} from '@mui/material'

import ListItemContent from '../list/ListItemContent'
import {ProjectIcon} from '../misc/icons'

export type PinnedProjectProps = {
  id: string
  title?: string
  subtitle?: string
  path: string
}

/**
 * Component for displaying a pinned project.
 */
export default function PinnedProject({
  title,
  subtitle,
  path,
  disableIcon = false,
}: PinnedProjectProps & {
  /**
   * Hides the icon, e.g. when the surrounding context already identifies the
   * type of the item.
   */
  disableIcon?: boolean
}) {
  return (
    <ListItemContent path={path}>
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
              fontStyle: title ? undefined : 'italic',
            }}
          >
            {title || 'Unnamed Project'}
          </Typography>
        }
      />
      {subtitle && (
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{whiteSpace: 'nowrap', flexShrink: 0}}
        >
          {subtitle}
        </Typography>
      )}
    </ListItemContent>
  )
}
