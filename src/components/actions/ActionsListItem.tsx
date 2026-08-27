import {Box, ListItemText, Typography} from '@mui/material'

import {type ActionSchema} from '../../hooks/useActions'
import PinButton from '../buttons/PinButton'
import ListItemBase from '../list/ListItemBase'
import ListItemContent from '../list/ListItemContent'

export type ActionsListItemProps = {
  schema: ActionSchema
  pinned?: boolean
  pinDisabled?: boolean
  onPin?: () => void
  onSelect?: () => void
}

export default function ActionsListItem({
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
          <PinButton
            pinned={pinned}
            onPin={onPin}
            itemLabel='action'
            itemLabelPlural='actions'
            disabled={pinDisabled}
            stopPropagation
          />
        </Box>
      </ListItemContent>
    </ListItemBase>
  )
}
