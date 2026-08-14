import {Box, IconButton, ListItemText, Tooltip, Typography} from '@mui/material'
import React from 'react'

import {type ActionSchema} from '../../hooks/useActions'
import ListItemBase from '../list/ListItemBase'
import ListItemContent from '../list/ListItemContent'
import {PinIcon} from '../misc/icons'

export type ActionsListItemProps = {
  schema: ActionSchema
  pinned?: boolean
  pinDisabled?: boolean
  onPin?: () => void
  onSelect?: () => void
}

export default React.memo(function ActionsListItem({
  schema,
  pinned,
  pinDisabled,
  onPin,
  onSelect,
}: ActionsListItemProps) {
  return (
    <ListItemBase>
      <ListItemContent onClick={onSelect}>
        <ListItemText
          primary={
            <Typography
              variant='body1'
              component='span'
              sx={{
                fontWeight: 700,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'block',
              }}
            >
              {schema.name || schema.action_id}
            </Typography>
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
        <Box sx={{display: 'flex', alignItems: 'center', flexShrink: 0, pl: 1}}>
          <Tooltip
            title={
              pinDisabled
                ? 'Sign in to pin actions'
                : pinned
                  ? 'Unpin action'
                  : 'Pin action'
            }
          >
            <span>
              <IconButton
                size='small'
                aria-label='pin'
                disabled={pinDisabled}
                color={pinned ? 'primary' : 'default'}
                // The pin sits within the clickable row: the click has to be
                // contained here, or it would select the action as well.
                //
                // The event is annotated because IconButton is an
                // OverridableComponent, and TypeScript cannot contextually
                // type a callback parameter through its overloaded call
                // signatures.
                onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                  event.preventDefault()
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
