import {ListItemText, Typography} from '@mui/material'

import ListItemContent from '../list/ListItemContent'

export type PinnedSchemaProps = {
  id: string
  title: string
}

/**
 * Component for displaying a pinned schema.
 */
export default function PinnedSchema({
  id,
  title,
  onClick,
}: PinnedSchemaProps & {onClick?: (props: PinnedSchemaProps) => void}) {
  return (
    <ListItemContent onClick={() => onClick?.({id, title})}>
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
    </ListItemContent>
  )
}
