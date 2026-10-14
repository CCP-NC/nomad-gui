import {Box, ButtonBase, ListItemText, Typography} from '@mui/material'

import {type ActionSchema} from '../../hooks/useActions'
import PinButton from '../buttons/PinButton'
import ListItemBase, {
  listItemPrimaryActionClassName,
} from '../list/ListItemBase'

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
  const name = schema.name || schema.action_id
  return (
    <ListItemBase tabIndex={-1}>
      <ButtonBase
        type='button'
        className={listItemPrimaryActionClassName}
        aria-label={`Select action ${name}`}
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
              {name}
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
      </ButtonBase>
      <Box sx={{display: 'flex', alignItems: 'center', flexShrink: 0, pl: 1}}>
        <PinButton
          pinned={pinned}
          onPin={onPin}
          itemLabel='action'
          itemLabelPlural='actions'
          itemName={name}
          disabled={pinDisabled}
          stopPropagation
          tabIndex={0}
        />
      </Box>
    </ListItemBase>
  )
}
