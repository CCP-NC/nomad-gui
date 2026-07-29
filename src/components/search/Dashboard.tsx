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
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogProps,
  DialogTitle,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material'
import {styled} from '@mui/material/styles'
import {cloneDeep, isArray} from 'lodash-es'
import React, {useCallback, useEffect, useState} from 'react'

import InputConfigRaw from '../../legacy/components/search/input/InputConfig'
import * as WidgetModule from '../../legacy/components/search/widgets/Widget'
import * as WidgetBoxPlotEditModule from '../../legacy/components/search/widgets/WidgetBoxPlotEdit'
import WidgetGridRaw from '../../legacy/components/search/widgets/WidgetGrid'
import * as WidgetHistogramEditModule from '../../legacy/components/search/widgets/WidgetHistogramEdit'
import * as WidgetPeriodicTableModule from '../../legacy/components/search/widgets/WidgetPeriodicTable'
import * as WidgetScatterPlotEditModule from '../../legacy/components/search/widgets/WidgetScatterPlotEdit'
import * as WidgetTermsEditModule from '../../legacy/components/search/widgets/WidgetTermsEdit'
import * as legacyUtils from '../../legacy/utils'
import {ContentButton} from '../buttons/SourceDialogButton'
import Markdown from '../markdown/Markdown'
import {
  AddCircleIcon,
  CodeIcon,
  ExpandLessIcon,
  ExpandMoreIcon,
  ReplayIcon,
} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import {useSearchContext} from './SearchContext'

// Casts for legacy untyped JS components and helpers at the migration boundary.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LegacyComponent = React.ComponentType<any>
type LegacySchema = {
  cast: (data: unknown, options?: object) => Record<string, unknown>
  validateSync: (data: unknown) => void
}
const InputConfig = InputConfigRaw as LegacyComponent
const WidgetGrid = WidgetGridRaw as LegacyComponent
const WidgetBoxPlotEdit =
  WidgetBoxPlotEditModule.WidgetBoxPlotEdit as LegacyComponent
const WidgetHistogramEdit =
  WidgetHistogramEditModule.WidgetHistogramEdit as LegacyComponent
const WidgetPeriodicTableEdit =
  WidgetPeriodicTableModule.WidgetPeriodicTableEdit as LegacyComponent
const WidgetScatterPlotEdit =
  WidgetScatterPlotEditModule.WidgetScatterPlotEdit as LegacyComponent
const WidgetTermsEdit = WidgetTermsEditModule.WidgetTermsEdit as LegacyComponent
const schemaWidgetBoxPlot =
  WidgetBoxPlotEditModule.schemaWidgetBoxPlot as LegacySchema
const schemaWidgetHistogram =
  WidgetHistogramEditModule.schemaWidgetHistogram as LegacySchema
const schemaWidgetPeriodicTable =
  WidgetPeriodicTableModule.schemaWidgetPeriodicTable as LegacySchema
const schemaWidgetScatterPlot =
  WidgetScatterPlotEditModule.schemaWidgetScatterPlot as LegacySchema
const schemaWidgetTerms =
  WidgetTermsEditModule.schemaWidgetTerms as LegacySchema
const getWidgetsObject = WidgetModule.getWidgetsObject as (
  list: Record<string, unknown>[],
) => Record<string, unknown>
const cleanse = legacyUtils.cleanse as (obj: Record<string, unknown>) => void

const DashboardAccordion = styled(Accordion)({
  backgroundColor: 'transparent',
  boxShadow: 'none',
  border: 'none',
})

const summaryMinHeight = 40
const DashboardAccordionSummary = styled(AccordionSummary)({
  padding: 0,
  margin: 0,
  minHeight: summaryMinHeight,
  '&.Mui-expanded': {
    minHeight: summaryMinHeight,
  },
  '& .MuiAccordionSummary-content': {
    margin: 0,
    '&.Mui-expanded': {
      margin: '0',
    },
  },
})

const DashboardAccordionDetails = styled(AccordionDetails)({
  padding: 0,
  display: 'block',
})

type DashboardSearchContext = {
  useWidgetsValue: () => Record<string, Widget> | undefined
  useAddWidget: () => (id: string, value: Widget) => void
  useResetWidgets: () => () => void
  useWidgetsState: () => [
    Record<string, Widget>,
    (widgets: Record<string, Widget>) => void,
  ]
}

type Widget = {
  id: string
  type: string
  editing?: boolean
  visible?: boolean
  layout?: Record<string, unknown>
  [key: string]: unknown
}

/**
 * A collapsible area that shows the currently active widgets in a grid.
 */
const Dashboard = React.memo(() => {
  'use no memo'
  const [expanded, setExpanded] = useState(true)
  const {useWidgetsValue, useAddWidget, useResetWidgets} =
    useSearchContext() as DashboardSearchContext
  const resetWidgets = useResetWidgets()
  const widgets = useWidgetsValue()
  const addWidget = useAddWidget()

  // Adds a new scatter plot widget
  const handleScatterplot = useCallback(() => {
    const index = Date.now()
    const id = index.toString()
    const layout = {x: Infinity, y: 0, w: 9, h: 6}
    const value: Widget = {
      id: id,
      editing: true,
      visible: false,
      layout: {
        sm: {...layout},
        md: {...layout},
        lg: {...layout},
        xl: {...layout},
        xxl: {...layout},
      },
      size: 1000,
      autorange: true,
      drag_mode: 'zoom',
      type: 'scatter_plot',
    }
    addWidget(id, value)
  }, [addWidget])

  // Adds a new periodic table widget
  const handlePeriodicTable = useCallback(() => {
    const index = Date.now()
    const id = index.toString()
    const layout = {x: Infinity, y: 0, w: 12, h: 9}
    const value: Widget = {
      id: id,
      editing: true,
      visible: false,
      layout: {
        sm: {...layout},
        md: {...layout},
        lg: {...layout},
        xl: {...layout},
        xxl: {...layout},
      },
      scale: 'linear',
      search_quantity: 'results.material.elements',
      type: 'periodic_table',
    }
    addWidget(id, value)
  }, [addWidget])

  // Adds a new histogram widget
  const handleHistogram = useCallback(() => {
    const index = Date.now()
    const id = index.toString()
    const layout = {x: Infinity, y: 0, w: 8, h: 3}
    const value: Widget = {
      id: id,
      editing: true,
      visible: false,
      layout: {
        sm: {...layout},
        md: {...layout},
        lg: {...layout},
        xl: {...layout},
        xxl: {...layout},
      },
      autorange: false,
      nbins: 30,
      y: {scale: 'linear'},
      type: 'histogram',
      show_input: false,
    }
    addWidget(id, value)
  }, [addWidget])

  // Adds a new histogram widget
  const handleTerms = useCallback(() => {
    const index = Date.now()
    const id = index.toString()
    const layout = {x: Infinity, y: 0, w: 6, h: 9}
    const value: Widget = {
      id: id,
      editing: true,
      visible: false,
      layout: {
        sm: {...layout},
        md: {...layout},
        lg: {...layout},
        xl: {...layout},
        xxl: {...layout},
      },
      scale: 'linear',
      type: 'terms',
    }
    addWidget(id, value)
  }, [addWidget])

  // Adds a new box plot widget
  const handleBoxPlot = useCallback(() => {
    const index = Date.now()
    const id = index.toString()
    const layout = {x: Infinity, y: 0, w: 9, h: 6}
    const value: Widget = {
      id: id,
      editing: true,
      visible: false,
      layout: {
        sm: {...layout},
        md: {...layout},
        lg: {...layout},
        xl: {...layout},
        xxl: {...layout},
      },
      sample_size: 1000,
      group_by_size: 10,
      autorange: true,
      show_points: true,
      type: 'box_plot',
    }
    addWidget(id, value)
  }, [addWidget])

  const handleExpand = useCallback(() => {
    setExpanded((old) => !old)
  }, [])

  const handleReset = useCallback(() => {
    resetWidgets()
  }, [resetWidgets])

  return (
    <DashboardAccordion expanded={expanded}>
      <DashboardAccordionSummary
        aria-controls='panel1a-content'
        id='panel1a-header'
      >
        <PageActions
          xs={{
            left: (
              <>
                <WidgetAddButton
                  title='Terms'
                  onClick={handleTerms}
                  tooltip='Add a terms widget to the dashboard'
                  tourId='widget-terms'
                />
                <WidgetAddButton
                  title='Histogram'
                  onClick={handleHistogram}
                  tooltip='Add a histogram widget to the dashboard'
                  tourId='widget-histogram'
                />
                <WidgetAddButton
                  title='Scatter plot'
                  onClick={handleScatterplot}
                  tooltip='Add a scatter plot widget to the dashboard'
                  tourId='widget-scatter-plot'
                />
                <WidgetAddButton
                  title='Box plot'
                  onClick={handleBoxPlot}
                  tooltip='Add a box plot widget to the dashboard'
                  tourId='widget-box-plot'
                />
                <WidgetAddButton
                  title='Periodic table'
                  onClick={handlePeriodicTable}
                  tooltip='Add a periodic table widget to the dashboard'
                  tourId='widget-periodic-table'
                />
                <Tooltip title='Reset the default dashboard configuration'>
                  <IconButton onClick={handleReset}>
                    <ReplayIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
                <DashboardExportButton
                  tooltip='Dashboard export/import'
                  title='Dashboard export/import'
                  DialogProps={{
                    maxWidth: 'md',
                    fullWidth: true,
                  }}
                  ButtonProps={{
                    size: 'small',
                  }}
                />
                <Tooltip title={expanded ? 'Hide dashboard' : 'Show dashboard'}>
                  <IconButton onClick={handleExpand}>
                    {expanded ? (
                      <ExpandLessIcon fontSize='small' />
                    ) : (
                      <ExpandMoreIcon fontSize='small' />
                    )}
                  </IconButton>
                </Tooltip>
              </>
            ),
          }}
        />
      </DashboardAccordionSummary>
      <DashboardAccordionDetails>
        <WidgetGrid />
      </DashboardAccordionDetails>
      {widgets &&
        Object.entries(widgets).map(([id, value]) => {
          if (!value.editing) return null
          const comp = {
            scatter_plot: <WidgetScatterPlotEdit key={id} widget={value} />,
            scatterplot: <WidgetScatterPlotEdit key={id} widget={value} />, // Deprecated misspelling
            periodic_table: <WidgetPeriodicTableEdit key={id} {...value} />,
            periodictable: <WidgetPeriodicTableEdit key={id} {...value} />, // Deprecated misspelling
            histogram: <WidgetHistogramEdit key={id} widget={value} />,
            terms: <WidgetTermsEdit key={id} {...value} />,
            box_plot: <WidgetBoxPlotEdit key={id} widget={value} />,
          }[value.type]
          return comp || null
        })}
    </DashboardAccordion>
  )
})
Dashboard.displayName = 'Dashboard'

export default Dashboard

type WidgetAddButtonProps = {
  title: string
  tooltip: string
  onClick: () => void
  /** Anchor for the apps tour, matched against `[data-tour-id="..."]`. */
  tourId?: string
}

const WidgetAddButton = ({
  title,
  tooltip,
  onClick,
  tourId,
}: WidgetAddButtonProps) => {
  return (
    <Tooltip title={tooltip || ''}>
      <Button
        variant='outlined'
        startIcon={<AddCircleIcon color='primary' />}
        onClick={onClick}
        data-tour-id={tourId}
      >
        <Typography variant='caption'>{title}</Typography>
      </Button>
    </Tooltip>
  )
}

const schemas: Record<string, LegacySchema> = {
  scatterplot: schemaWidgetScatterPlot, // Deprecated misspelling
  scatter_plot: schemaWidgetScatterPlot,
  periodictable: schemaWidgetPeriodicTable, // Deprecated misspelling
  periodic_table: schemaWidgetPeriodicTable,
  histogram: schemaWidgetHistogram,
  terms: schemaWidgetTerms,
  box_plot: schemaWidgetBoxPlot,
}

export type DashboardExportButtonProps = {
  tooltip?: string
  title?: string
  DialogProps?: Partial<DialogProps>
  ButtonProps?: Record<string, unknown>
}

/**
 * A button that displays a dialog that can be used to modify the current
 * dashboard setup.
 */
export const DashboardExportButton = React.memo<DashboardExportButtonProps>(
  ({tooltip, title, DialogProps, ButtonProps}) => {
    'use no memo'
    const {useWidgetsState} = useSearchContext() as DashboardSearchContext
    const [widgets, setWidgets] = useWidgetsState()
    const [widgetExport, setWidgetExport] = useState<
      Record<string, unknown>[] | undefined
    >()
    const [widgetImport, setWidgetImport] = useState<
      Record<string, unknown>[] | undefined
    >()
    const [widgetImportError, setWidgetImportError] = useState<string | null>(
      null,
    )
    const [open, setOpen] = useState(false)

    // The widget export data. Only reacts if the menu is open.
    useEffect(() => {
      if (!open) return
      // Work on a copy: data in Recoil is unmutable
      const widgetsExport = cloneDeep(widgets)

      const exp = Object.values(widgetsExport)
        .map((widget) => {
          const schema = schemas[widget.type]
          const casted = schema?.cast(widget, {stripUnknown: true})
          if (!casted) return undefined

          // Remove undefined values. YUP cannot do this, and the YAML
          // serialization will otherwise include these.
          cleanse(casted)

          // Perform custom sort: type first, layout last
          const sorted: Record<string, unknown> = {}
          if (casted['type']) sorted['type'] = casted['type']
          const fields = new Set(['type', 'layout'])
          for (const [key, value] of Object.entries(casted)) {
            if (!fields.has(key)) {
              sorted[key] = value
            }
          }
          if (casted['layout']) sorted['layout'] = casted['layout']
          return sorted
        })
        .filter((v): v is Record<string, unknown> => v !== undefined)
      setWidgetExport(exp)
    }, [open, widgets])

    // Validate new widget config
    const handleChange = useCallback((data: unknown) => {
      if (!isArray(data)) return
      let error
      for (const widget of data as Widget[]) {
        const type = widget.type
        const schema = schemas[type]
        if (!schema) return
        try {
          schema.validateSync(widget)
        } catch (e) {
          setWidgetImportError((e as Error).message)
          error = e
          break
        }
      }
      if (!error) {
        setWidgetImport(data as Record<string, unknown>[])
        setWidgetImportError(null)
      }
    }, [])

    // Save the dashboard setup
    const handleSave = useCallback(() => {
      if (widgetImport) {
        if (widgetImportError) return
        const widgetsInternal = getWidgetsObject(widgetImport)
        setWidgets(widgetsInternal as Record<string, Widget>)
      }
      setOpen(false)
    }, [widgetImportError, widgetImport, setWidgets])

    const handleClose = () => {
      setOpen(false)
    }

    return (
      <ContentButton
        tooltip={tooltip}
        buttonContent={<CodeIcon fontSize='small' />}
        ButtonProps={{
          ...ButtonProps,
          onClick: () => {
            setOpen(true)
          },
        }}
      >
        <Dialog {...DialogProps} open={open} onClose={handleClose}>
          {title && <DialogTitle>{title}</DialogTitle>}
          <DialogContent>
            <Markdown content='The current dashboard configuration in YAML. You can modify it here directly and save it to update the dashboard.' />
            <InputConfig
              data={widgetExport}
              format='YAML'
              maxRows={30}
              minRows={30}
              onChange={handleChange}
              error={widgetImportError}
              onError={setWidgetImportError}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button disabled={!!widgetImportError} onClick={handleSave}>
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </ContentButton>
    )
  },
)
DashboardExportButton.displayName = 'DashboardExportButton'
