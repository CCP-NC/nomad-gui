import {
  Box,
  CardContent,
  CardHeader,
  CardProps,
  Collapse,
  Card as MUICard,
  Divider as MUIDivider,
  Skeleton,
  Typography,
  TypographyProps,
} from '@mui/material'
import Grid, {GridProps, GridSize} from '@mui/material/Grid'
import React, {PropsWithChildren, useCallback, useMemo, useState} from 'react'

import {MSectionRequest} from '../../models/graphRequestModels'
import BandStructureViewer, {BandStructure} from '../editor/BandStructureViewer'
import BrillouinZoneViewer, {BrillouinZone} from '../editor/BrillouinZoneViewer'
import DOSViewer, {DOS} from '../editor/DOSViewer'
import ElementItem, {Element} from '../editor/ElementItem'
import EnergyVolumeCurveViewer, {
  EvMechanicalProperties,
} from '../editor/EnergyVolumeCurveViewer'
import GeometryOptimizationViewer, {
  GeometryOptimization,
} from '../editor/GeometryOptimizationViewer'
import HDF5Editor, {HDF5} from '../editor/HDF5Editor'
import HeatCapacityViewer, {HeatCapacity} from '../editor/HeatCapacityViewer'
import HelmholtzFreeEnergyViewer, {
  HelmholtzFreeEnergy,
} from '../editor/HelmholtzFreeEnergyViewer'
import ImagePreviewItem, {ImagePreview} from '../editor/ImagePreviewItem'
import MaterialViewer, {Material} from '../editor/MaterialViewer'
import PlotEditor, {Plot} from '../editor/PlotEditor'
import QuantityEditor, {Quantity} from '../editor/QuantityEditor'
import RadialDistributionFunctionViewer, {
  RadialDistributionFunction,
} from '../editor/RadialDistributionFunctionViewer'
import RadiusOfGyrationViewer, {
  RadiusOfGyration,
} from '../editor/RadiusOfGyrationViewer'
import RichTextEditor, {RichText} from '../editor/RichTextEditor'
import SubSectionEditor, {SubSection} from '../editor/SubSectionEditor'
import SubSectionNavEditor, {SubSectionNav} from '../editor/SubSectionNavEditor'
import SubSectionTableEditor, {
  SubSectionTable,
} from '../editor/SubSectionTableEditor'
import TrajectoryViewer, {Trajectory} from '../editor/TrajectoryViewer'
import WorkflowViewer, {Workflow} from '../editor/WorkflowViewer'
import ErrorBoundary from '../misc/ErrorBoundary'
import ExpandMore from '../misc/ExpandMore'
import ConditionItem, {Condition} from './ConditionItem'
import {useContainerContext} from './ContainerContext'
import ContainerItem, {Container} from './ContainerItem'
import DividerItem, {Divider} from './DividerItem'
import ImageItem, {Image} from './ImageItem'
import MarkdownItem, {Markdown} from './MarkdownItem'
import TextItem, {Text} from './TextItem'
import ValueItem, {Value} from './ValueItem'
import {layoutPropsContext} from './useLayoutProps'

type RegularBreakpoints = {
  lg?: GridSize
  md?: GridSize
  sm?: GridSize
  xl?: GridSize
  xs?: GridSize
}

const components = {
  text: TextItem,
  markdown: MarkdownItem,
  image: ImageItem,
  container: ContainerItem,
  value: ValueItem,
  divider: DividerItem,
  condition: ConditionItem,
  quantity: QuantityEditor,
  element: ElementItem,
  richText: RichTextEditor,
  sub_section: SubSectionEditor,
  subSectionNav: SubSectionNavEditor,
  table: SubSectionTableEditor,
  imagePreview: ImagePreviewItem,
  plot: PlotEditor,
  material: MaterialViewer,
  band_structure_electronic: BandStructureViewer,
  band_structure_vibrational: BandStructureViewer,
  brillouin_zone_electronic: BrillouinZoneViewer,
  brillouin_zone_vibrational: BrillouinZoneViewer,
  dos_electronic: DOSViewer,
  dos_vibrational: DOSViewer,
  heat_capacity: HeatCapacityViewer,
  helmholtz_free_energy: HelmholtzFreeEnergyViewer,
  radial_distribution_function: RadialDistributionFunctionViewer,
  radius_of_gyration: RadiusOfGyrationViewer,
  geometry_optimization: GeometryOptimizationViewer,
  workflow: WorkflowViewer,
  hdf5: HDF5Editor,
  trajectories: TrajectoryViewer,
  energy_volume_curve: EnergyVolumeCurveViewer,
}

export type LayoutItem =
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
  | HeatCapacity
  | HelmholtzFreeEnergy
  | RadialDistributionFunction
  | RadiusOfGyration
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

  const {depth} = useContainerContext()
  const [expanded, setExpanded] = useState(
    !collapsedChildren || expandedByDefault || false,
  )
  const breakpointProps = {
    xs: layout.xs || 12,
    sm: layout.sm,
    md: layout.md,
    lg: layout.lg,
    xl: layout.xl,
  }

  const handleExpand = useCallback(() => {
    setExpanded((prev) => !prev)
  }, [setExpanded])

  const actions = useMemo(() => {
    const actions: React.ReactNode[] = []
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
  }, [collapsedChildren, handleExpand, expanded])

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
    <Grid sx={{flexGrow: 1}} size={breakpointProps} {...gridProps}>
      <layoutPropsContext.Provider value={{}}>
        <MUICard
          sx={{
            ...sx,
            border: depth === 0 ? undefined : 'unset',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: depth === 0 ? undefined : 'none',
          }}
        >
          {title && (
            <CardHeader
              sx={{
                py: depth === 0 ? 1 : 0,
                px: depth === 0 ? 2 : 0,
              }}
              title={
                <Typography
                  variant={
                    `h${Math.min(Math.max(depth + 2, 1), 6)}` as TypographyProps['variant']
                  }
                >
                  {title}
                </Typography>
              }
              action={actions.length > 0 ? actions : undefined}
            />
          )}
          {depth === 0 && <MUIDivider />}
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
      : {layout, writable}
  return React.createElement(component, props)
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

  return (
    <ErrorBoundary renderError={renderError}>
      <RenderedLayout layout={layout} loading={loading} writable={writable} />
    </ErrorBoundary>
  )
}
