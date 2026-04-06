import {
  CardMedia,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import React from 'react'

import {getLogoUrl} from '../../assets/utils'
import {useNorthTools} from '../../hooks/useNorthTools'
import {NORTHIcon} from '../misc/icons'
import {ToolLaunchStopAction, ToolOpenAction} from './ToolActions'

export type PinnedNORTHToolProps = {
  id: string
  title: string
  subtitle?: string
}

/**
 * Component for displaying a pinned NORTHTool.
 */
export default React.memo(function PinnedNORTHTool({
  id,
  title,
  subtitle,
}: PinnedNORTHToolProps) {
  const {getTool} = useNorthTools()
  const tool = getTool(id)
  const logoUrl = tool ? getLogoUrl(tool.icon) : undefined

  return (
    <ListItem sx={{height: '100%', gap: 1.5, pr: 1}}>
      <ListItemIcon sx={{minWidth: 'auto'}}>
        {logoUrl ? (
          <CardMedia
            component='img'
            image={logoUrl}
            alt=''
            sx={{height: 20, width: 20, objectFit: 'contain'}}
          />
        ) : (
          <NORTHIcon fontSize='small' color='primary' />
        )}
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
      <Typography
        variant='caption'
        color='text.secondary'
        sx={{whiteSpace: 'nowrap', flexShrink: 0}}
      >
        {subtitle}
      </Typography>
      <ToolOpenAction toolName={id} />
      <ToolLaunchStopAction toolName={id} />
    </ListItem>
  )
})
