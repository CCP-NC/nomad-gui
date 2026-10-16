import {
  Box,
  CardContent,
  CardProps,
  Collapse,
  Card as MUICard,
  Skeleton,
  SxProps,
  Theme,
  useTheme,
} from '@mui/material'
import Grid, {GridProps, GridSize} from '@mui/material/Grid'
import React, {PropsWithChildren, useCallback, useMemo, useState} from 'react'

import {MSectionRequest} from '../../models/graphRequestModels'
import {CardHeader} from '../cards/CardHeader'
import type {BandStructure} from '../editor/BandStructureViewer'
import type {BrillouinZone} from '../editor/BrillouinZoneViewer'
import type {DOS} from '../editor/DOSViewer'
import ElementItem, {Element} from '../editor/ElementItem'
import type {EvMechanicalProperties} from '../editor/EnergyVolumeCurveViewer'
import type {GeometryOptimization} from '../editor/GeometryOptimizationViewer'
import type {GreensFunctions} from '../editor/GreensFunctionsViewer'
import type {HDF5} from '../editor/HDF5Editor'
import type {HeatCapacity} from '../editor/HeatCapacityViewer'
import type {HelmholtzFreeEnergy} from '../editor/HelmholtzFreeEnergyViewer'
import ImagePreviewItem, {ImagePreview} from '../editor/ImagePreviewItem'
import MaterialViewer, {Material} from '../editor/MaterialViewer'
import type {MeanSquaredDisplacement} from '../editor/MeanSquaredDisplacementViewer'
import type {Plot} from '../editor/PlotEditor'
import QuantityEditor, {Quantity} from '../editor/QuantityEditor'
import type {RadialDistributionFunction} from '../editor/RadialDistributionFunctionViewer'
import type {RadiusOfGyration} from '../editor/RadiusOfGyrationViewer'
import type {RichText} from '../editor/RichTextEditor'
import SubSectionEditor, {SubSection} from '../editor/SubSectionEditor'
import SubSectionNavEditor, {SubSectionNav} from '../editor/SubSectionNavEditor'
import SubSectionTableEditor, {
  SubSectionTable,
} from '../editor/SubSectionTableEditor'
import type {Trajectory} from '../editor/TrajectoryViewer'
import type {Workflow} from '../editor/WorkflowViewer'
import ErrorBoundary from '../misc/ErrorBoundary'
import ExpandMore from '../misc/ExpandMore'
import AppItem, {App} from './AppItem'
import ConditionItem, {Condition} from './ConditionItem'
import {useContainerContext} from './ContainerContext'
import ContainerItem, {Container} from './ContainerItem'
import DividerItem, {Divider} from './DividerItem'
import ImageItem, {Image} from './ImageItem'
import LazyLayoutItem from './LazyLayoutItem'
import MarkdownItem, {Markdown} from './MarkdownItem'
import TextItem, {Text} from './TextItem'
import ValueItem, {Value} from './ValueItem'
import {layoutPropsContext} from './useLayoutProps'

/**
 * Item sizes per breakpoint. The breakpoints refer to the width of the
 * layout area (see `LAYOUT_BREAKPOINTS`), not to the viewport.
 */
type RegularBreakpoints = {
  lg?: GridSize
  md?: GridSize
  sm?: GridSize
  xl?: GridSize
  xs?: GridSize
}

export const LAYOUT_CONTAINER_NAME = 'entry-layout'

/**
 * Minimum widths (px) of the layout area for the breakpoints used in layout
 * definitions. These are container widths, not viewport widths: the layout
 * area shrinks and grows with the main menu and the side panels, and is never
 * wider than about 1000px, so the theme's viewport breakpoints do not apply.
 */
export const LAYOUT_BREAKPOINTS = {
  xs: 0,
  sm: 600,
  md: 700,
  lg: 800,
  xl: 900,
} as const

const containerBreakpoints = ['sm', 'md', 'lg', 'xl'] as const

/**
 * The styles Grid uses for an item `size`, built from the CSS variables that
 * the parent Grid container sets. `flexGrow` is left out on purpose: items
 * always grow.
 */
function gridSizeStyles(size: GridSize | undefined) {
  if (size === 'grow') {
    return {flexBasis: 0, maxWidth: '100%'}
  }
  if (size === 'auto') {
    return {flexBasis: 'auto', flexShrink: 0, maxWidth: 'none', width: 'auto'}
  }
  if (typeof size === 'number') {
    return {
      flexBasis: 'auto',
      width: `calc(100% * ${size} / var(--Grid-parent-columns) - (var(--Grid-parent-columns) - ${size}) * (var(--Grid-parent-columnSpacing) / var(--Grid-parent-columns)))`,
    }
  }
  return undefined
}

/**
 * Sizes the item with container queries against the root layout, so that
 * items reflow whenever the layout area changes width, not only when the
 * window does.
 */
function containerSizeSx(
  theme: Theme,
  breakpoints: RegularBreakpoints,
): SxProps<Theme> {
  const sx: Record<string, ReturnType<typeof gridSizeStyles>> = {}
  // Ascending order, so that the rule for the widest matching breakpoint wins.
  for (const breakpoint of containerBreakpoints) {
    const styles = gridSizeStyles(breakpoints[breakpoint])
    if (styles) {
      // `theme.containerQueries(name)` hands back a shared mutable object, so
      // it has to be called afresh for every query rather than held onto.
      const query = theme
        .containerQueries(LAYOUT_CONTAINER_NAME)
        .up(LAYOUT_BREAKPOINTS[breakpoint])
      sx[query] = styles
    }
  }
  return sx
}

const components = {
  app: AppItem,
  text: TextItem,
  markdown: MarkdownItem,
  image: ImageItem,
  container: ContainerItem,
  value: ValueItem,
  divider: DividerItem,
  condition: ConditionItem,
  quantity: QuantityEditor,
  element: ElementItem,
  richText: React.lazy(() => import('../editor/RichTextEditor')),
  sub_section: SubSectionEditor,
  subSectionNav: SubSectionNavEditor,
  table: SubSectionTableEditor,
  imagePreview: ImagePreviewItem,
  plot: React.lazy(() => import('../editor/PlotEditor')),
  material: MaterialViewer,
  band_structure_electronic: React.lazy(
    () => import('../editor/BandStructureViewer'),
  ),
  band_structure_vibrational: React.lazy(
    () => import('../editor/BandStructureViewer'),
  ),
  brillouin_zone_electronic: React.lazy(
    () => import('../editor/BrillouinZoneViewer'),
  ),
  brillouin_zone_vibrational: React.lazy(
    () => import('../editor/BrillouinZoneViewer'),
  ),
  dos_electronic: React.lazy(() => import('../editor/DOSViewer')),
  dos_vibrational: React.lazy(() => import('../editor/DOSViewer')),
  greens_functions_electronic: React.lazy(
    () => import('../editor/GreensFunctionsViewer'),
  ),
  heat_capacity: React.lazy(() => import('../editor/HeatCapacityViewer')),
  helmholtz_free_energy: React.lazy(
    () => import('../editor/HelmholtzFreeEnergyViewer'),
  ),
  radial_distribution_function: React.lazy(
    () => import('../editor/RadialDistributionFunctionViewer'),
  ),
  radius_of_gyration: React.lazy(
    () => import('../editor/RadiusOfGyrationViewer'),
  ),
  mean_squared_displacement: React.lazy(
    () => import('../editor/MeanSquaredDisplacementViewer'),
  ),
  geometry_optimization: React.lazy(
    () => import('../editor/GeometryOptimizationViewer'),
  ),
  workflow: React.lazy(() => import('../editor/WorkflowViewer')),
  hdf5: React.lazy(() => import('../editor/HDF5Editor')),
  trajectories: React.lazy(() => import('../editor/TrajectoryViewer')),
  energy_volume_curve: React.lazy(
    () => import('../editor/EnergyVolumeCurveViewer'),
  ),
}

const lazyComponentTypes = new Set(['geometry_optimization', 'workflow'])
const codeSplitComponentTypes = new Set([
  'richText',
  'band_structure_electronic',
  'band_structure_vibrational',
  'brillouin_zone_electronic',
  'brillouin_zone_vibrational',
  'dos_electronic',
  'dos_vibrational',
  'greens_functions_electronic',
  'heat_capacity',
  'helmholtz_free_energy',
  'radial_distribution_function',
  'radius_of_gyration',
  'mean_squared_displacement',
  'geometry_optimization',
  'workflow',
  'hdf5',
  'plot',
  'trajectories',
  'energy_volume_curve',
])

export type LayoutItem =
  | App
  | Condition
  | Text
  | Markdown
  | Image
  | Container
  | Value
  | Divider
  | Quantity
  | Element
  | RichText
  | SubSection
  | SubSectionNav
  | SubSectionTable
  | ImagePreview
  | Plot
  | Material
  | BandStructure
  | BrillouinZone
  | DOS
  | GreensFunctions
  | HeatCapacity
  | HelmholtzFreeEnergy
  | RadialDistributionFunction
  | RadiusOfGyration
  | MeanSquaredDisplacement
  | GeometryOptimization
  | Workflow
  | HDF5
  | Trajectory
  | EvMechanicalProperties

export type AbstractItem = {
  type: string
  title?: string
  grow?: boolean
  editable?: boolean
  technicalView?: boolean
  children?: LayoutItem[]
  /**
   * If this property is given, the card is expandable.
   * An optional array of children that are displayed even when the
   * card is collapsed.
   */
  collapsedChildren?: LayoutItem[]
  /**
   * If `collapsedChildren` is given, this flag determines if the
   * the card is expanded by default.
   */
  expandedByDefault?: boolean
  expandTransitionTimeout?: number
  disableUnavailable?: boolean
  request?: MSectionRequest
} & RegularBreakpoints &
  Pick<Partial<CardProps>, 'sx'>

export type AbstractContainer = AbstractItem & {
  children: LayoutItem[]
}

/**
 * Every layout item is rendered inside an Item component that
 * provides common functionality like titles.
 */
export function Item({
  layout,
  children,
  loading,
  ...gridProps
}: {layout: LayoutItem; loading: boolean} & GridProps & PropsWithChildren) {
  const {
    title,
    sx,
    collapsedChildren,
    expandedByDefault,
    expandTransitionTimeout,
  } = layout as AbstractItem

  const theme = useTheme()
  const {depth} = useContainerContext()
  const [expanded, setExpanded] = useState(
    !collapsedChildren || expandedByDefault || false,
  )
  const [headerAction, setHeaderAction] = useState<React.ReactNode>(null)
  const {sm, md, lg, xl} = layout as AbstractItem
  const sizeSx = useMemo(
    () => containerSizeSx(theme, {sm, md, lg, xl}),
    [theme, sm, md, lg, xl],
  )

  const handleExpand = useCallback(() => {
    setExpanded((prev) => !prev)
  }, [setExpanded])

  const actions = useMemo(() => {
    const actions: React.ReactNode[] = []
    if (headerAction) {
      actions.push(<Box key='header-action'>{headerAction}</Box>)
    }
    if (collapsedChildren) {
      actions.push(
        <ExpandMore
          key='expand'
          size='small'
          expanded={expanded}
          onClick={handleExpand}
        />,
      )
    }
    return actions
  }, [collapsedChildren, handleExpand, expanded, headerAction])

  const height = layout.type === 'quantity' ? '48px' : '100%'
  const content =
    loading && !layout?.children?.length ? (
      <Skeleton variant='rounded' width='100%' height={height} />
    ) : (
      children
    )
  const collapsedContent =
    loading && !layout?.children?.length ? (
      <Skeleton variant='rounded' width='100%' height={height} />
    ) : (
      collapsedChildren
    )

  return (
    <Grid sx={[{flexGrow: 1}, sizeSx]} size={layout.xs || 12} {...gridProps}>
      <layoutPropsContext.Provider
        value={{registerHeaderAction: setHeaderAction}}
      >
        <MUICard
          sx={{
            // Only the outermost card clips. Nested cards have no padding,
            // so clipping them would cut content overflowing into the
            // padding of the parent card.
            overflow: depth === 0 ? 'hidden' : 'visible',
            ...sx,
            border: depth === 0 ? undefined : 'unset',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: depth === 0 ? undefined : 'none',
          }}
        >
          {title && (
            <CardHeader title={title} depth={depth} actions={actions} />
          )}
          {collapsedChildren && (
            <CardContent
              sx={{
                display: 'flex',
                padding: depth === 0 ? 2 : 0,
                '&:last-child': {paddingBottom: depth === 0 ? 2 : 0},
              }}
            >
              <Box sx={{flexGrow: 1, width: '100%'}}>
                {collapsedContent as React.ReactNode}
              </Box>
              {!title && actions.length > 0 && (
                <Box sx={{marginLeft: 1, marginRight: -1, marginTop: -1}}>
                  {actions}
                </Box>
              )}
            </CardContent>
          )}
          <Collapse
            in={expanded}
            unmountOnExit
            timeout={expandTransitionTimeout}
            sx={{
              display: 'flex',
              flexGrow: 1,
              minHeight: 0,
            }}
          >
            <CardContent
              sx={{
                height: '100%',
                width: '100%',
                display: 'flex',
                marginTop: collapsedChildren ? -2 : 0,
                py: depth === 0 ? 1 : 0,
                px: depth === 0 ? 2 : 0,
                '&:last-child': {paddingBottom: depth === 0 ? 2 : 0},
              }}
            >
              <Box sx={{flexGrow: 1, width: '100%'}}>{content}</Box>
              {!title && actions.length > 0 && !collapsedChildren && (
                <Box sx={{marginRight: -1, marginTop: -1, marginLeft: 1}}>
                  {actions}
                </Box>
              )}
            </CardContent>
          </Collapse>
        </MUICard>
      </layoutPropsContext.Provider>
    </Grid>
  )
}

function RenderedLayout({layout, loading, writable}: LayoutProps) {
  const type = layout.type
  const component = components[type]
  if (!component) {
    throw new Error(`Unknown layout type: ${type}`)
  }
  const props =
    component === ContainerItem
      ? {layout, loading, writable}
      : {
          layout,
          writable,
          ...(layout.technicalView !== undefined && {
            technicalView: layout.technicalView,
          }),
        }
  const rendered = React.createElement(
    component as React.ComponentType<typeof props>,
    props,
  )
  const withCodeSplitFallback = codeSplitComponentTypes.has(type) ? (
    <React.Suspense
      fallback={
        <Skeleton
          aria-label={
            type === 'richText'
              ? 'Loading rich text editor'
              : 'Loading visualization'
          }
          variant='rounded'
          height='100%'
        />
      }
    >
      {rendered}
    </React.Suspense>
  ) : (
    rendered
  )
  return lazyComponentTypes.has(type) ? (
    <LazyLayoutItem>{withCodeSplitFallback}</LazyLayoutItem>
  ) : (
    withCodeSplitFallback
  )
}

export type LayoutProps = {
  /**
   * The root layout of the layout to render.
   */
  layout: LayoutItem
  /**
   * Whether the layout is currently loading.
   */
  loading?: boolean
  /**
   * Whether the entry can be written to. Separate from the layout as writability is
   * determined by the entry permissions and whether preview is enabled or not.
   */
  writable?: boolean
}

/**
 * Renders the given data with the layout given by its root layout.
 */
export function Layout({
  layout,
  loading = false,
  writable = true,
}: LayoutProps) {
  const {depth} = useContainerContext()
  const renderError = useCallback(
    (error: Error) => {
      let layoutString
      try {
        layoutString = JSON.stringify(layout, null, 2)
      } catch {
        layoutString = 'Could not stringify layout'
      }
      return (
        <div>
          Error rendering layout:
          <pre>{layoutString}</pre>
          <br />
          {error.message}
        </div>
      )
    },
    [layout],
  )

  const rendered = (
    <ErrorBoundary renderError={renderError}>
      <RenderedLayout layout={layout} loading={loading} writable={writable} />
    </ErrorBoundary>
  )

  // Nested layouts are rendered by containers and measure against the root.
  if (depth >= 0) {
    return rendered
  }

  return (
    <Box
      data-testid='layout-container'
      sx={{
        // Establishes the query container that all items, at every depth, are
        // sized against. `inline-size` also contains the width, so the item
        // sizes that get chosen can never change the width that chose them.
        containerType: 'inline-size',
        containerName: LAYOUT_CONTAINER_NAME,
        width: '100%',
      }}
    >
      {rendered}
    </Box>
  )
}
