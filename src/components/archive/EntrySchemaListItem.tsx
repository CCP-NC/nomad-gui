import {
  Box,
  Chip,
  IconButton,
  ListItemText,
  Tooltip,
  Typography,
} from '@mui/material'
import React from 'react'

import {type EntrySchema} from '../../hooks/useEntrySchemas'
import ListItemBase from '../list/ListItemBase'
import ListItemContent from '../list/ListItemContent'
import {InfoIcon, PinIcon} from '../misc/icons'

export type EntrySchemaListItemProps = {
  schema: EntrySchema
  showSource?: boolean
  pinned?: boolean
  pinDisabled?: boolean
  onPin?: () => void
  onPreview?: () => void
  onSelect?: () => void
}

export default React.memo(function EntrySchemaListItem({
  schema,
  showSource,
  pinned,
  pinDisabled,
  onPin,
  onPreview,
  onSelect,
}: EntrySchemaListItemProps) {
  return (
    <ListItemBase>
      <ListItemContent onClick={onSelect}>
        <ListItemText
          primary={
            <Box
              component='span'
              sx={{display: 'flex', alignItems: 'center', gap: 1, minWidth: 0}}
            >
              <Typography
                variant='body1'
                component='span'
                sx={{
                  fontWeight: 700,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {schema.name}
              </Typography>
              {showSource && schema.sourceLabel && (
                <Chip
                  size='small'
                  variant='outlined'
                  label={schema.sourceLabel}
                  sx={{flexShrink: 0, maxWidth: 200}}
                />
              )}
            </Box>
          }
          secondary={
            schema.description ? (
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
                {schema.description}
              </Typography>
            ) : undefined
          }
        />
        <Box sx={{display: 'flex', alignItems: 'center', flexShrink: 0}}>
          <Tooltip title='Preview schema'>
            <IconButton
              size='small'
              aria-label='preview'
              onClick={(event: React.MouseEvent) => {
                event.stopPropagation()
                onPreview?.()
              }}
            >
              <InfoIcon />
            </IconButton>
          </Tooltip>
          <Tooltip
            title={
              pinDisabled
                ? 'Sign in to pin schemas'
                : pinned
                  ? 'Unpin schema'
                  : 'Pin schema'
            }
          >
            <span>
              <IconButton
                size='small'
                aria-label='pin'
                disabled={pinDisabled}
                color={pinned ? 'primary' : 'default'}
                onClick={(event: React.MouseEvent) => {
                  event.stopPropagation()
                  onPin?.()
                }}
              >
                <PinIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </ListItemContent>
    </ListItemBase>
  )
})
