import {
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import {Link} from '@tanstack/react-router'

import {ProjectIcon} from '../misc/icons'

export type PinnedProjectProps = {
  id: string
  title: string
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
}: PinnedProjectProps) {
  return (
    <ListItemButton component={Link} to={path} sx={{height: '100%', gap: 1.5}}>
      <ListItemIcon sx={{minWidth: 'auto'}}>
        <ProjectIcon fontSize='small' color='primary' />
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
      {subtitle && (
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{whiteSpace: 'nowrap', flexShrink: 0}}
        >
          {subtitle}
        </Typography>
      )}
    </ListItemButton>
  )
}
