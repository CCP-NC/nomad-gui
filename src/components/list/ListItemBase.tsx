import {ListItemButton} from '@mui/material'
import {type ReactNode, forwardRef} from 'react'

import {SxProps} from '../../utils/types'

/**
 * Class name for the element that carries the main action of a list item,
 * e.g. the button that selects the row. When it receives keyboard focus, the
 * focus ring is drawn around the whole row instead of around this element, so
 * the ring matches the full clickable area of the row.
 */
export const listItemPrimaryActionClassName = 'ListItemBase-primaryAction'

const focusRing = {
  outline: '2px solid',
  outlineColor: 'primary.main',
} as const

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
          // MUI marks the row as focus-visible whenever any descendant has
          // keyboard focus and paints it with the same gray used for other
          // states. Keep hover as the only tint so that focus and hover stay
          // distinct; keyboard focus is shown with a ring instead.
          '&.Mui-focusVisible': {
            backgroundColor: 'transparent',
          },
          '&.Mui-focusVisible:hover': {
            backgroundColor: 'action.hover',
          },
          // The ring surrounds the whole row when the row itself or its
          // primary action has keyboard focus. It is inset so that it is not
          // clipped by the list container, and the row's horizontal padding
          // keeps the content clear of it. `:focus-visible` keeps it from
          // showing up on mouse clicks.
          '&:focus-visible': {
            ...focusRing,
            outlineOffset: '-2px',
          },
          '@supports selector(:has(*))': {
            [`&:has(.${listItemPrimaryActionClassName}:focus-visible)`]: {
              ...focusRing,
              outlineOffset: '-2px',
            },
          },
          // Secondary actions (info, pin, ...) get their own ring, so that
          // only the focused button is outlined, not the row.
          '& .MuiIconButton-root:focus-visible': {
            ...focusRing,
            outlineOffset: '-2px',
          },
          ...sx,
        }}
      >
        {children}
      </ListItemButton>
    )
  },
)

export default ListItemBase
