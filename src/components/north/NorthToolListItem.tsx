import {
  Box,
  CardMedia,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import React from 'react'

import {useNorthTools} from '../../hooks/useNorthTools'
import ListItemContent from '../list/ListItemContent'
import {NORTHIcon} from '../misc/icons'
import {
  ToolDescriptionAction,
  ToolLaunchStopAction,
  ToolOpenAction,
  ToolPinAction,
} from './ToolActions'

export type PinnedNorthToolProps = {
  id: string
  title: string
  subtitle?: string
}

export type NorthToolListItemProps = {
  /* Tool name (id). */
  id: string
  /* Title to display. Falls back to the tool's own title/name. */
  title?: string
  /* Optional secondary text (e.g. last-visited timestamp). */
  subtitle?: string
  /* Show the tool's short_description as the secondary line. */
  showShortDescription?: boolean
  /* Show the description (?) action. */
  showDescription?: boolean
  /* Show the pin action. */
  showPin?: boolean
  /**
   * Hides the icon, e.g. when the surrounding context already identifies the
   * type of the item.
   */
  disableIcon?: boolean
  /* Whether the tool is pinned (for the pin action toggle state). */
  pinned?: boolean
  /* Callback when the pin action is clicked. */
  onPin?: () => void
}

export default React.memo(function NorthToolListItem({
  id,
  title,
  subtitle,
  showShortDescription = false,
  showDescription = false,
  showPin = false,
  pinned,
  onPin,
  disableIcon = false,
}: NorthToolListItemProps) {
  const {getTool} = useNorthTools()
  const tool = getTool(id)
  const logoUrl = tool?.icon
  const displayTitle = title ?? tool?.title ?? id

  return (
    <ListItemContent>
      {!disableIcon && (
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
      )}
      <ListItemText
        primary={
          <Typography
            variant='body1'
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {displayTitle}
          </Typography>
        }
        secondary={
          showShortDescription && tool?.short_description ? (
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
              {tool.short_description}
            </Typography>
          ) : undefined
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
      <Box sx={{display: 'flex', alignItems: 'center', flexShrink: 0}}>
        {showDescription && tool && <ToolDescriptionAction tool={tool} />}
        <ToolOpenAction toolName={id} />
        <ToolLaunchStopAction toolName={id} />
        {showPin && <ToolPinAction pinned={pinned} onPin={onPin} />}
      </Box>
    </ListItemContent>
  )
})
