import {ListItemIcon, ListItemText, Typography} from '@mui/material'

import ListItemContent from '../list/ListItemContent'
import DashboardAvatar from './DashboardAvatar'

export type PinnedDashboardProps = {
  id: string
  title: string
  subtitle?: string
  path: string
  /** URL of the plugin's shipped icon, if any. */
  icon?: string | null
}

export default function PinnedDashboard({
  title,
  subtitle,
  path,
  icon,
}: PinnedDashboardProps) {
  return (
    <ListItemContent path={path}>
      <ListItemIcon sx={{minWidth: 'auto'}}>
        <DashboardAvatar iconUrl={icon} size={20} alt={title} />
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
    </ListItemContent>
  )
}
