import {Box, ListItemIcon, ListItemText, Typography} from '@mui/material'
import React from 'react'

import DashboardAvatar from '../../components/dashboards/DashboardAvatar'
import ListItemBase from '../../components/list/ListItemBase'
import ListItemContent from '../../components/list/ListItemContent'
import {DashboardInfo} from '../../hooks/useDashboards'
import {
  DashboardConfigAction,
  DashboardOpenInNewTabAction,
  DashboardPinAction,
  DashboardViewAction,
} from './DashboardActions'

export type DashboardListItemProps = {
  dashboard: DashboardInfo
  pinned?: boolean
  onPin?: () => void
}

export default React.memo(function DashboardListItem({
  dashboard,
  pinned,
  onPin,
}: DashboardListItemProps) {
  return (
    <ListItemBase>
      <ListItemContent>
        <ListItemIcon sx={{minWidth: 'auto'}}>
          <DashboardAvatar
            iconUrl={dashboard.icon}
            size={20}
            alt={dashboard.name ?? dashboard.id ?? ''}
          />
        </ListItemIcon>
        <ListItemText
          primary={
            <Typography
              variant='body1'
              sx={{
                fontWeight: 700,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {dashboard.name ?? dashboard.id}
            </Typography>
          }
          secondary={
            dashboard.description ? (
              <Typography
                variant='body2'
                color='text.secondary'
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  display: 'block',
                }}
              >
                {dashboard.description}
              </Typography>
            ) : undefined
          }
        />
        <Box sx={{display: 'flex', alignItems: 'center', flexShrink: 0}}>
          <DashboardPinAction pinned={pinned} onPin={onPin} />
          <DashboardConfigAction dashboard={dashboard} />
          <DashboardOpenInNewTabAction dashboard={dashboard} />
          <DashboardViewAction dashboard={dashboard} />
        </Box>
      </ListItemContent>
    </ListItemBase>
  )
})
