import {ListItemButton} from '@mui/material'
import {type ReactNode, forwardRef} from 'react'

import {SxProps} from '../../utils/types'

export type ListItemBaseProps = {
  children: ReactNode
  tabIndex?: number
} & SxProps

/**
 * Component that is used as the root for any list items.
 */
const ListItemBase = forwardRef<HTMLDivElement, ListItemBaseProps>(
  function ListItemBase({children, sx, tabIndex}, ref) {
    return (
      <ListItemButton
        disableRipple
        ref={ref}
        role='listitem'
        tabIndex={tabIndex}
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
