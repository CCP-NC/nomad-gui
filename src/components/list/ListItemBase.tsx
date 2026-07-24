import {ListItemButton} from '@mui/material'
import {forwardRef, type ReactNode} from 'react'

import {SxProps} from '../../utils/types'

export type ListItemBaseProps = {
  children: ReactNode
} & SxProps

/**
 * Component that is used as the root for any list items.
 */
const ListItemBase = forwardRef<HTMLDivElement, ListItemBaseProps>(
  function ListItemBase({children, sx}, ref) {
    return (
      <ListItemButton
        disableRipple
        ref={ref}
        role="listitem"
        sx={{
          cursor: 'default',
          py: 0,
          ...sx,
        }}
      >
        {children}
      </ListItemButton>
    )
  },
)

export default ListItemBase
