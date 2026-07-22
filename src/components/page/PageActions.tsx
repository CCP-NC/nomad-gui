import {
  Box,
  Button,
  Menu,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {ReactNode, useState} from 'react'

import {SxProps} from '../../utils/types'
import {MoreVertIcon} from '../misc/icons'

type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export type BreakpointLayout = {
  /** Node shown on the left side of the row, after the title block.
   *  Pass a fragment to include multiple children. */
  left?: ReactNode
  /** Node shown on the right side of the row.
   *  Pass a fragment to include multiple children. */
  right?: ReactNode
  /** Node shown inside the overflow menu. PageActions renders a MoreVertIcon
   *  IconButton on the far right that opens a Menu with this node as its
   *  children. Pass a fragment of <MenuItem> elements. */
  menu?: ReactNode
  /** Node rendered on its own full-width row below the main row.
   *  Typically a search field on small screens. */
  fullWidth?: ReactNode
}

export type PageActionsProps = {
  title?: string | ReactNode
  icon?: ReactNode
  disableMargin?: boolean
  disableWrap?: boolean
  titleAdornment?: ReactNode
  /** Per-breakpoint layouts. Cascade follows MUI sx convention: a layout
   *  defined at one breakpoint applies upward until a larger breakpoint
   *  overrides it. Always define `xs` as the fallback.
   *
   *  Note: when a node moves between breakpoint layouts, React unmounts the
   *  old subtree and mounts the new one — open dialogs/menus inside an action
   *  component will reset on resize across the breakpoint. */
  xs?: BreakpointLayout
  sm?: BreakpointLayout
  md?: BreakpointLayout
  lg?: BreakpointLayout
  xl?: BreakpointLayout
}

const BREAKPOINTS: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl']

/**
 * Actions shown at the top of a page. The caller declares one layout per
 * breakpoint (`xs`/`sm`/`md`/`lg`/`xl`); each layout assigns a node to the
 * `left`, `right`, `menu`, or `fullWidth` slot. Pass a fragment to include
 * multiple children in a slot. Layouts cascade upward like MUI sx breakpoint
 * values.
 */
export function PageActions({
  icon,
  title,
  titleAdornment,
  disableMargin,
  disableWrap,
  xs,
  sm,
  md,
  lg,
  xl,
  sx = [],
}: PageActionsProps & SxProps) {
  const theme = useTheme()
  const upSm = useMediaQuery(theme.breakpoints.up('sm'))
  const upMd = useMediaQuery(theme.breakpoints.up('md'))
  const upLg = useMediaQuery(theme.breakpoints.up('lg'))
  const upXl = useMediaQuery(theme.breakpoints.up('xl'))

  const current: Breakpoint = upXl
    ? 'xl'
    : upLg
      ? 'lg'
      : upMd
        ? 'md'
        : upSm
          ? 'sm'
          : 'xs'

  const layouts: Record<Breakpoint, BreakpointLayout | undefined> = {
    xs,
    sm,
    md,
    lg,
    xl,
  }
  const currentIdx = BREAKPOINTS.indexOf(current)
  let layout: BreakpointLayout = {}
  for (let i = currentIdx; i >= 0; i--) {
    const candidate = layouts[BREAKPOINTS[i]]
    if (candidate) {
      layout = candidate
      break
    }
  }

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const isMenuOpen = Boolean(anchorEl)

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: disableWrap ? 'nowrap' : 'wrap',
        my: disableMargin ? 0 : 1,
        minHeight: 32,
        gap: 1,
        rowGap: 1,
        columnGap: 1,
        ...sx,
      }}
    >
      {title && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {icon}
          <Typography variant='h3' color='primary'>
            {title}
          </Typography>
          {titleAdornment}
        </Box>
      )}
      {layout.fullWidth && (
        <Box sx={{flexBasis: '100%', width: '100%'}}>{layout.fullWidth}</Box>
      )}
      {title && layout.left && <Box />}
      {layout.left}
      <Box sx={{flexGrow: 1}} />
      {layout.right}
      {layout.menu && (
        <>
          <Button
            variant='outlined'
            onClick={handleMenuClick}
            aria-label='More actions'
            sx={{p: '5px'}}
          >
            <MoreVertIcon />
          </Button>
          <Menu
            anchorEl={anchorEl}
            open={isMenuOpen}
            onClose={handleMenuClose}
            onClick={(e) => {
              e.stopPropagation()
              handleMenuClose()
            }}
          >
            {layout.menu}
          </Menu>
        </>
      )}
    </Box>
  )
}
