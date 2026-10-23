import {
  Box,
  Breakpoint,
  Button,
  Menu,
  SxProps as MuiSxProps,
  Theme,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material'
import {ReactNode, useState} from 'react'

import {SxProps} from '../../utils/types'
import {InfoIcon, MoreVertIcon} from '../misc/icons'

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
  /** Description shown in a tooltip on an info icon by the title. */
  subtitle?: string | ReactNode
  icon?: ReactNode
  disableMargin?: boolean
  disableWrap?: boolean
  titleAdornment?: ReactNode
  /** Per-breakpoint layouts. The active layout is chosen from the width this
   *  component actually occupies, not from the viewport — a component in a
   *  narrow column resolves to a small breakpoint even on a wide screen.
   *  Thresholds are the MUI breakpoint values.
   *
   *  Cascade follows MUI sx convention: a layout defined at one breakpoint
   *  applies upward until a larger breakpoint overrides it. The smallest
   *  layout you declare is also what renders on engines without container
   *  query support, so declaring `xs` remains the norm.
   *
   *  Note: the switch is done in CSS, so **every declared layout is mounted**
   *  and the inactive ones are hidden. Slot content must therefore tolerate
   *  being instantiated once per declared breakpoint — do not share a `ref` or
   *  uncontrolled state between two layouts, and prefer a single layout when
   *  the content is expensive or stateful. */
  xs?: BreakpointLayout
  sm?: BreakpointLayout
  md?: BreakpointLayout
  lg?: BreakpointLayout
  xl?: BreakpointLayout
}

const BREAKPOINTS = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
] as const satisfies readonly Breakpoint[]

/** Name of the CSS query container established by the root element. Named
 *  rather than anonymous so that a consumer introducing its own container
 *  cannot capture these queries. */
const CONTAINER_NAME = 'page-actions'

export type LayoutRange = {
  /** Breakpoint whose layout this is, and the width it becomes visible at. */
  breakpoint: Breakpoint
  /** Next declared breakpoint, at which this layout is hidden again.
   *  Undefined for the largest declared layout, which stays visible. */
  until?: Breakpoint
}

/**
 * The container-width range each declared layout is visible in: from its own
 * breakpoint up to the next declared one. This is the CSS equivalent of the
 * old cascade, where a layout applied upward until a larger one overrode it —
 * gaps collapse, so declaring `xs` and `xl` makes `xs` cover everything below
 * `xl`.
 */
export function getLayoutRanges(
  layouts: Partial<Record<Breakpoint, BreakpointLayout | undefined>>,
): LayoutRange[] {
  const declared = BREAKPOINTS.filter((breakpoint) => layouts[breakpoint])
  return declared.map((breakpoint, i) => ({
    breakpoint,
    until: declared[i + 1],
  }))
}

/**
 * Actions shown at the top of a page. The caller declares one layout per
 * breakpoint (`xs`/`sm`/`md`/`lg`/`xl`); each layout assigns a node to the
 * `left`, `right`, `menu`, or `fullWidth` slot. Pass a fragment to include
 * multiple children in a slot. Layouts cascade upward like MUI sx breakpoint
 * values.
 *
 * The active breakpoint comes from the width this component occupies, not from
 * the viewport, so the layout reacts to things a media query cannot see — a
 * sidebar opening, a page container's max width, or a table toolbar's padding.
 * The browser resolves it with CSS container queries rather than a JS
 * measurement, so it is right on the first paint and no layout is unmounted on
 * resize.
 */
export function PageActions({
  icon,
  title,
  subtitle,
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

  // `theme.containerQueries(name)` hands back a shared mutable object, so it
  // has to be called afresh for every query rather than held onto.
  const containerUp = (breakpoint: Breakpoint) =>
    theme.containerQueries(CONTAINER_NAME).up(breakpoint)

  const layouts = {xs, sm, md, lg, xl}
  const ranges = getLayoutRanges(layouts)

  return (
    <Box
      data-testid='page-actions'
      sx={{
        // Establishes the query container the layouts below are measured
        // against. `inline-size` also contains the width, so the layout that
        // gets chosen can never change the width that chose it.
        containerType: 'inline-size',
        containerName: CONTAINER_NAME,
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
            // Icon (SvgIcon inherits by default) and title share this color;
            // a step past text.secondary so it doesn't read as disabled
            color: theme.palette.mode === 'dark' ? 'grey.400' : 'grey.800',
          }}
        >
          {icon}
          <Typography variant='h3' component='h2' sx={{fontWeight: 600}}>
            {title}
          </Typography>
          {subtitle && (
            <Tooltip title={subtitle}>
              <InfoIcon
                tabIndex={0}
                aria-label='Description'
                fontSize='small'
                sx={{color: 'text.secondary', flexShrink: 0}}
              />
            </Tooltip>
          )}
          {titleAdornment}
        </Box>
      )}
      {ranges.map(({breakpoint, until}, i) => (
        <PageActionsLayout
          key={breakpoint}
          breakpoint={breakpoint}
          layout={layouts[breakpoint]!}
          hasTitle={Boolean(title)}
          sx={{
            // The smallest declared layout is the base case, so engines
            // without container query support fall back to it rather than
            // rendering nothing. Larger layouts opt in from their own
            // breakpoint and out again at the next declared one; MUI sorts
            // `@container` keys by min-width, so the later rule wins.
            display: i === 0 ? 'contents' : 'none',
            ...(i > 0 && {[containerUp(breakpoint)]: {display: 'contents'}}),
            ...(until && {[containerUp(until)]: {display: 'none'}}),
          }}
        />
      ))}
    </Box>
  )
}

/**
 * One breakpoint's slots. `display: contents` on the wrapper takes it out of
 * the box tree while active, so the slots stay direct flex children of the row
 * and the full-width row and the growing spacer keep working. The wrapper is a
 * plain div with no semantics of its own, so dropping its box costs nothing in
 * the accessibility tree.
 *
 * The spacer between `left` and `right` pushes `right` to the far end with an
 * auto margin rather than `flexGrow`, so it never competes with a growing slot
 * for the free space.
 *
 * Each layout owns its own menu state: all declared layouts are mounted, and a
 * shared anchor would let a hidden layout's button drive the visible one.
 */
function PageActionsLayout({
  breakpoint,
  layout,
  hasTitle,
  sx,
}: {
  breakpoint: Breakpoint
  layout: BreakpointLayout
  hasTitle: boolean
  sx: MuiSxProps<Theme>
}) {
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
    <Box data-breakpoint={breakpoint} sx={sx}>
      {layout.fullWidth && (
        <Box sx={{flexBasis: '100%', width: '100%'}}>{layout.fullWidth}</Box>
      )}
      {hasTitle && layout.left && <Box />}
      {layout.left}
      <Box sx={{ml: 'auto'}} />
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
