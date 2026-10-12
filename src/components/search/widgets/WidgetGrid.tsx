/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {Box, Paper} from '@mui/material'
import {styled} from '@mui/material/styles'
import clsx from 'clsx'
import {cloneDeep, range} from 'lodash-es'
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react'
import {
  Layout as GridLayoutItem,
  Layouts as GridLayouts,
  Responsive as ResponsiveGridLayout,
} from 'react-grid-layout'
import {useResizeDetector} from 'react-resize-detector'

import {WidgetBoxPlot as WidgetBoxPlotRaw} from '../../../legacy/components/search/widgets/WidgetBoxPlot'
import {WidgetHistogram as WidgetHistogramRaw} from '../../../legacy/components/search/widgets/WidgetHistogram'
import {WidgetPeriodicTable as WidgetPeriodicTableRaw} from '../../../legacy/components/search/widgets/WidgetPeriodicTable'
import {WidgetScatterPlot as WidgetScatterPlotRaw} from '../../../legacy/components/search/widgets/WidgetScatterPlot'
import {WidgetTerms as WidgetTermsRaw} from '../../../legacy/components/search/widgets/WidgetTerms'
import {useSearchContext} from '../SearchContext'

// Breakpoints are designed so that the periodic table is always properly
// visible for each breakpoint/column combination
const periodicTableMinWidth = 710
const periodicTableCols = 12
const cols = {xxl: 36, xl: 30, lg: 24, md: 18, sm: 12}
type Breakpoint = keyof typeof cols
const breakpoints = Object.fromEntries(
  Object.entries(cols).map(([size, nCols]) => {
    return [size, (periodicTableMinWidth / periodicTableCols) * nCols]
  }),
) as Record<Breakpoint, number>
const breakpointNames = Object.keys(breakpoints) as Breakpoint[]
const sizes = Object.entries(breakpoints) as [Breakpoint, number][]
const margin: [number, number] = [0, 0]

interface WidgetLayout {
  x?: number
  y?: number
  w?: number
  h?: number
  minW?: number
  minH?: number
}

export interface WidgetConfig {
  type: string
  visible?: boolean
  index?: number
  layout?: Partial<Record<Breakpoint, WidgetLayout>>
  [key: string]: unknown
}

type Widgets = Record<string, WidgetConfig>

type WidgetComponentProps = WidgetConfig & {id: string; className?: string}

// Casts for legacy untyped JS components at the migration boundary.
type WidgetComponent = React.ComponentType<WidgetComponentProps>
const WidgetBoxPlot = WidgetBoxPlotRaw as unknown as WidgetComponent
const WidgetHistogram = WidgetHistogramRaw as unknown as WidgetComponent
const WidgetPeriodicTable = WidgetPeriodicTableRaw as unknown as WidgetComponent
const WidgetScatterPlot = WidgetScatterPlotRaw as unknown as WidgetComponent
const WidgetTerms = WidgetTermsRaw as unknown as WidgetComponent

const widgetComponents: Record<string, WidgetComponent> = {
  scatter_plot: WidgetScatterPlot,
  scatterplot: WidgetScatterPlot, // Deprecated misspelling
  periodic_table: WidgetPeriodicTable,
  periodictable: WidgetPeriodicTable, // Deprecated misspelling
  histogram: WidgetHistogram,
  terms: WidgetTerms,
  box_plot: WidgetBoxPlot,
}

/**
 * Used for calculating the number of columns based on the current width.
 * @param width The grid width
 * @returns The number of columns.
 */
function getNCols(width: number | undefined): number {
  let breakpoint: Breakpoint = 'sm'
  for (const [key, size] of sizes) {
    breakpoint = key
    if (width !== undefined && width >= size) break
  }
  return cols[breakpoint]
}

const Root = styled('div')(({theme}) => ({
  position: 'relative',
  marginLeft: theme.spacing(-0.75),
  marginRight: theme.spacing(-0.75),
  // Transitions are disabled until the grid has settled after mounting.
  // Otherwise the items animate from the origin to their places, as
  // react-grid-layout switches from top/left positioning to CSS transforms
  // after the first render.
  '&:not(.animate) .react-grid-item': {
    transition: 'none',
  },
}))

const ContainerOuter = styled('div')({
  position: 'relative',
})

// Class name given to the widget component. Targeting it explicitly (instead of
// e.g. '& > *') gives the rule enough specificity to override the size the
// widgets set on their own root element, such as the 100% width/height of
// Floatable.
const widgetClassName = 'WidgetGrid-widget'

const ContainerInner = styled(Paper)(({theme}) => ({
  position: 'absolute',
  top: theme.spacing(0.75),
  bottom: theme.spacing(0.75),
  left: theme.spacing(0.75),
  right: theme.spacing(0.75),
  height: 'unset',
  width: 'unset',
  // The widget component itself
  [`& > .${widgetClassName}`]: {
    position: 'absolute',
    top: theme.spacing(0.5),
    bottom: theme.spacing(1.25),
    left: theme.spacing(1.5),
    right: theme.spacing(1.5),
    height: 'unset',
    width: 'unset',
  },
}))

interface ResizeHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  handleAxis?: string
}

/**
 * A custom resize handle component for the grid items.
 */
const ResizeHandle = React.forwardRef<HTMLDivElement, ResizeHandleProps>(
  function ResizeHandle({handleAxis, ...restProps}, ref) {
    return (
      <div
        ref={ref}
        className={clsx(
          'react-resizable-handle',
          `react-resizable-handle-${handleAxis}`,
        )}
        {...restProps}
      >
        <Box
          sx={{
            position: 'absolute',
            bottom: '0.25rem',
            right: '0.25rem',
            width: '8px',
            height: '8px',
            borderRight: '2px solid',
            borderBottom: '2px solid',
            borderColor: 'text.primary',
          }}
        ></Box>
      </div>
    )
  },
)

export interface WidgetGridProps {
  className?: string
}

/**
 * A component that is used to display all of the widgets in an interactive
 * grid. The items can be moved around and resized.
 */
const WidgetGrid = React.memo(function WidgetGrid({
  className,
}: WidgetGridProps) {
  const {useWidgetsState} = useSearchContext()
  const {ref, width} = useResizeDetector<HTMLDivElement>()
  const [widgets, setWidgets] = useWidgetsState() as [
    Widgets,
    (updater: (old: Widgets) => Widgets) => void,
  ]
  const [validWidth, setValidWidth] = useState<number>()
  const nCols = getNCols(validWidth)
  const [animate, setAnimate] = useState(false)

  // Create the layouts
  const layout = useMemo(() => {
    // If layouts are not provided for all different breakpoints, duplicate the
    // closest layout that is found. We need to work on copies as the widgets
    // information is immutable.
    const widgetCopies: Widgets = {}
    for (const [id, widget] of Object.entries(widgets)) {
      if (!widget.visible) continue
      if (!widget.layout) {
        widgetCopies[id] = widget
        continue
      }
      const widgetCopy = cloneDeep(widget)
      const widgetLayout = widgetCopy.layout as NonNullable<
        WidgetConfig['layout']
      >
      for (const i of range(0, breakpointNames.length)) {
        const breakpoint = breakpointNames[i]
        if (!widgetLayout[breakpoint]) {
          for (const j of range(1, breakpointNames.length - 1)) {
            const breakpointSmaller = widgetLayout[breakpointNames[i - j]]
            const breakpointBigger = widgetLayout[breakpointNames[i + j]]
            if (breakpointSmaller) {
              widgetLayout[breakpoint] = breakpointSmaller
              break
            } else if (breakpointBigger) {
              widgetLayout[breakpoint] = breakpointBigger
              break
            }
          }
        }
      }
      widgetCopies[id] = widgetCopy
    }

    const layouts: GridLayouts = {}
    for (const breakpoint of breakpointNames) {
      // This is the layout in the format as react-grid-layout would read it. x:
      // Infinity means that we want to place the item at the very end.
      layouts[breakpoint] = Object.entries(widgetCopies).map(([id, value]) => {
        const layout = value.layout?.[breakpoint]
        return {
          i: id,
          x: layout?.x ?? Infinity,
          y: layout?.y ?? 0,
          w: layout?.w ?? 3,
          h: layout?.h ?? 3,
          minW: layout?.minW ?? 3,
          minH: layout?.minH ?? 3,
        }
      })
    }
    return layouts
  }, [widgets])

  // The grid children are memoized as instructed in the docs of
  // 'react-grid-layout' for performance.
  const children = useMemo(() => {
    return Object.entries(widgets)
      .filter(([, value]) => value?.visible)
      .sort((a, b) => (b[1].index ?? 0) - (a[1].index ?? 0))
      .map(([id, value]) => {
        const Comp = widgetComponents[value.type]
        return (
          <ContainerOuter key={id}>
            <ContainerInner>
              <Comp id={id} {...value} className={widgetClassName}></Comp>
            </ContainerInner>
          </ContainerOuter>
        )
      })
  }, [widgets])

  // Mount the grid only after the width has been succesfully calculated. Also
  // the latest valid width is stored and used for the actual grid, since upon
  // the changing route, the width of the component goes to zero causing
  // unwanted flickering. The ResizeObserver reports the first width only after
  // the browser has painted, so the element is also measured directly here to
  // avoid rendering an empty frame before the grid appears.
  useLayoutEffect(() => {
    const measuredWidth = width || ref.current?.getBoundingClientRect().width
    if (measuredWidth) {
      setValidWidth(measuredWidth)
    }
  }, [width, ref])

  // Enable transitions only after the grid has been mounted and painted once
  // in its final positions.
  useEffect(() => {
    if (!validWidth || animate) return
    const frame = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(frame)
  }, [validWidth, animate])

  // The layouts are stored when they are changed. This allows retaining the
  // layout for each breakpoint individually. Notice that we need to feed in the
  // changed layout back to the component so that it works in a controlled
  // manner.
  const handleLayoutChange = useCallback(
    (layout: GridLayoutItem[], allLayouts: GridLayouts) => {
      setWidgets((old) => {
        const newLayout = cloneDeep(old)
        for (const [breakpoint, value] of Object.entries(allLayouts)) {
          for (const layout of value) {
            const widget = newLayout[layout.i]
            widget.layout ??= {}
            widget.layout[breakpoint as Breakpoint] = cloneDeep(layout)
          }
        }
        return newLayout
      })
    },
    [setWidgets],
  )

  return (
    <Root ref={ref} className={clsx(className, animate && 'animate')}>
      {validWidth ? (
        <ResponsiveGridLayout
          className='layout'
          layouts={layout}
          compactType='horizontal'
          draggableHandle='.dragHandle'
          autoSize={true}
          onLayoutChange={handleLayoutChange}
          isDraggable={true}
          isResizable={true}
          isBounded={true}
          rowHeight={validWidth / nCols}
          margin={margin}
          breakpoints={breakpoints}
          cols={cols}
          resizeHandle={<ResizeHandle />}
          width={validWidth}
        >
          {children}
        </ResponsiveGridLayout>
      ) : null}
    </Root>
  )
})

export default WidgetGrid
