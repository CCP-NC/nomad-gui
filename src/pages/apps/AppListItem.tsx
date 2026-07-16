import {
  Box,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import {Link} from '@tanstack/react-router'
import React from 'react'

import {AppIcon} from '../../components/misc/icons'
import {App} from '../../models/configModels'
import {AppConfigAction, AppPinAction, AppReadmeAction} from './AppActions'

export type AppListItemProps = {
  app: App
  pinned?: boolean
  onPin?: () => void
}

export default React.memo(function AppListItem({
  app,
  pinned,
  onPin,
}: AppListItemProps) {
  return (
    <ListItem disablePadding sx={{height: '100%', pr: 1}}>
      <ListItemButton
        component={Link}
        to={`/apps/${app.path}`}
        sx={{gap: 1.5, minWidth: 0}}
      >
        <ListItemIcon sx={{minWidth: 'auto'}}>
          <AppIcon fontSize='small' color='primary' />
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
              {app.label}
            </Typography>
          }
          secondary={
            app.description ? (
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
                {app.description}
              </Typography>
            ) : undefined
          }
        />
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{whiteSpace: 'nowrap', flexShrink: 0}}
        >
          {app.category}
        </Typography>
      </ListItemButton>
      <Box sx={{display: 'flex', alignItems: 'center', flexShrink: 0, px: 1}}>
        <AppConfigAction app={app} />
        <AppReadmeAction app={app} />
        <AppPinAction pinned={pinned} onPin={onPin} />
      </Box>
    </ListItem>
  )
})
