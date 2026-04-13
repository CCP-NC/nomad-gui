import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'

import {ProjectIcon} from '../misc/icons'

export type PinnedSchemaProps = {
  id: string
  title: string
}

const listItemSx = {height: '100%', gap: 1.5}

/**
 * Component for displaying a pinned schema.
 */
export default function PinnedSchema({
  id,
  title,
  onClick,
}: PinnedSchemaProps & {onClick?: (props: PinnedSchemaProps) => void}) {
  const content = (
    <>
      <ListItemIcon sx={{minWidth: 'auto'}}>
        <ProjectIcon fontSize='small' color='primary' />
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
    </>
  )

  return onClick ? (
    <ListItemButton sx={listItemSx} onClick={() => onClick({id, title})}>
      {content}
    </ListItemButton>
  ) : (
    <ListItem sx={listItemSx}>{content}</ListItem>
  )
}
