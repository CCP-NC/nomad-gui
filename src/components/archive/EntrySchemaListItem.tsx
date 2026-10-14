import {
  Box,
  ButtonBase,
  Chip,
  ListItemText,
  Tooltip,
  Typography,
} from '@mui/material'
import IconButton from '@mui/material/IconButton'
import React from 'react'

import {type EntrySchema} from '../../hooks/useEntrySchemas'
import PinButton from '../buttons/PinButton'
import ListItemBase, {
  listItemPrimaryActionClassName,
} from '../list/ListItemBase'
import {InfoIcon} from '../misc/icons'

export type EntrySchemaListItemProps = {
  schema: EntrySchema
  showSource?: boolean
  pinned?: boolean
  pinDisabled?: boolean
  onPin?: () => void
  onPreview?: () => void
  onSelect?: () => void
}

export default function EntrySchemaListItem({
  schema,
  showSource,
  pinned,
  pinDisabled,
  onPin,
  onPreview,
  onSelect,
}: EntrySchemaListItemProps) {
  return (
    <ListItemBase tabIndex={-1}>
      <ButtonBase
        type='button'
        className={listItemPrimaryActionClassName}
        aria-label={`Select schema ${schema.name}`}
        disabled={!onSelect}
        onClick={onSelect}
        disableRipple
        sx={{
          flex: 1,
          minWidth: 0,
          gap: 1.5,
          py: 0.5,
          color: 'text.primary',
          textAlign: 'left',
          justifyContent: 'flex-start',
          // The focus ring is drawn by ListItemBase around the whole row.
          outline: 'none',
        }}
      >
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
      </ButtonBase>
      <Box sx={{display: 'flex', alignItems: 'center', flexShrink: 0}}>
        <Tooltip title='Preview schema'>
          <IconButton
            size='small'
            tabIndex={0}
            aria-label={`Preview ${schema.name}`}
            onClick={(event: React.MouseEvent) => {
              event.stopPropagation()
              onPreview?.()
            }}
          >
            <InfoIcon />
          </IconButton>
        </Tooltip>
        <PinButton
          pinned={pinned}
          onPin={onPin}
          itemLabel='schema'
          itemLabelPlural='schemas'
          itemName={schema.name}
          disabled={pinDisabled}
          stopPropagation
          tabIndex={0}
        />
      </Box>
    </ListItemBase>
  )
}
