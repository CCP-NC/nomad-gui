import {ListItemIcon, ListItemText, Typography} from '@mui/material'

import ListItemContent from '../list/ListItemContent'
import {AppIcon} from '../misc/icons'

export type PinnedAppProps = {
  id: string
  title: string
  subtitle?: string
  path: string
}

/**
 * Component for displaying a pinned app.
 */
export default function PinnedApp({
  title,
  subtitle,
  path,
  disableIcon = false,
}: PinnedAppProps & {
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
          <AppIcon fontSize='small' color='primary' />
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
