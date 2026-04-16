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
  Alert,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from '@mui/material'
import {styled} from '@mui/material/styles'
import {makeStyles} from '@mui/styles'
import {isEmpty, range} from 'lodash-es'
import PropTypes from 'prop-types'
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {bool, number} from 'yup'

import {
  CropFreeIcon,
  FullscreenIcon,
  PanToolIcon,
  ReplayIcon,
  SearchIcon,
} from '../../../../components/misc/icons'
import useUnitContext from '../../../../components/units/useUnitContext'
import {DType, parseJMESPath} from '../../../utils'
import {Action} from '../../Actions'
import PlotScatter from '../../plotting/PlotScatter'
import {getAxisConfig, getData} from '../../plotting/common'
import {Quantity} from '../../units/Quantity'
import {Unit} from '../../units/Unit'
import Floatable from '../../visualization/Floatable'
import {useSearchContext} from '../SearchContext'
import {Widget, schemaAxis, schemaMarkers, schemaWidget} from './Widget'

const StyledToggleButtonGroup = styled(ToggleButtonGroup)(({theme}) => ({
  '& .MuiToggleButtonGroup-grouped': {
    margin: theme.spacing(0, 0.25),
    border: 0,
    '&.Mui-disabled': {
      border: 0,
    },
    '&:not(:first-of-type)': {
      borderRadius: theme.shape.borderRadius,
    },
    '&:first-of-type': {
      borderRadius: theme.shape.borderRadius,
    },
  },
}))

/**
 * A thin wrapper for displaying a Plotly scatter plot as a widget.
 */
const useStyles = makeStyles((theme) => ({
  widget: {
    width: '100%',
    height: '100%',
  },
  divider: {
    margin: theme.spacing(0.5, 0.5),
  },
  alert: {
    overflow: 'auto',
  },
}))

export const WidgetScatterPlot = React.memo(
  ({
    id,
    title,
    description,
    x,
    y,
    markers,
    size,
    autorange,
    drag_mode,
    className,
    onSelected,
  }) => {
    const styles = useStyles()
    const {units} = useUnitContext()
    const canvas = useRef()
    const [float, setFloat] = useState(false)
    const [loadingData, setLoadingData] = useState(true)
    const {useSetWidget, useHits, useSearchQuantityDefinition, useSetFilter} =
      useSearchContext()

    // Parse JMESPath queries for x/y/color quantities
    const [xParsed, yParsed, colorParsed, errorJMESPath] = useMemo(() => {
      const xParsed = parseJMESPath(x?.search_quantity)
      const yParsed = parseJMESPath(y?.search_quantity)
      const colorParsed = markers?.color?.search_quantity
        ? parseJMESPath(markers.color.search_quantity)
        : {}
      if (xParsed.error || yParsed.error || colorParsed.error) {
        return [
          {},
          {},
          undefined,
          'Invalid JMESPath query, please check your syntax.',
        ]
      }
      return [xParsed, yParsed, colorParsed, undefined]
    }, [
      markers?.color?.search_quantity,
      x?.search_quantity,
      y?.search_quantity,
    ])

    // Fetch definitions for x/y/color quantities
    const {
      searchQuantityDefinition: xDefinition,
      error: errorX,
      loading: loadingX,
    } = useSearchQuantityDefinition(xParsed.quantity)
    const {
      searchQuantityDefinition: yDefinition,
      error: errorY,
      loading: loadingY,
    } = useSearchQuantityDefinition(yParsed.quantity)
    const {
      searchQuantityDefinition: colorDefinition,
      error: errorColor,
      loading: loadingColor,
    } = useSearchQuantityDefinition(colorParsed.quantity)
    let error = errorJMESPath || errorX || errorY || errorColor
    let loadingDef = loadingX || loadingY || loadingColor

    // Get storage unit for API communication
    const {storageUnitX, storageUnitY, storageUnitColor, discrete} =
      useMemo(() => {
        if (error || loadingDef) return {}
        const storageUnitX = new Unit(xDefinition.unit || 'dimensionless')
        const storageUnitY = new Unit(yDefinition.unit || 'dimensionless')
        const storageUnitColor = new Unit(
          colorDefinition?.unit || 'dimensionless',
        )
        const discrete =
          colorDefinition &&
          new Set([DType.String, DType.Enum]).has(colorDefinition?.dtype)
        return {storageUnitX, storageUnitY, storageUnitColor, discrete}
      }, [xDefinition, yDefinition, colorDefinition, error, loadingDef])

    // Create final axis config for the plot
    const {xAxis, yAxis, colorAxis} = useMemo(() => {
      if (error || loadingDef) return {xAxis: {}, yAxis: {}, colorAxis: {}}
      return {
        xAxis: getAxisConfig(x, xDefinition, units),
        yAxis: getAxisConfig(y, yDefinition, units),
        colorAxis: markers?.color
          ? getAxisConfig(markers.color, colorDefinition, units)
          : {},
      }
    }, [
      error,
      loadingDef,
      xDefinition,
      yDefinition,
      colorDefinition,
      markers?.color,
      x,
      units,
      y,
    ])

    const setXFilter = useSetFilter(xParsed.quantity)
    const setYFilter = useSetFilter(yParsed.quantity)

    const setWidget = useSetWidget(id)
    const pagination = useMemo(
      () => ({
        page_size: size,
        order: 'asc',
      }),
      [size],
    )
    const required = useMemo(() => {
      const include = new Set(['entry_id'])
      for (const config of [xParsed, yParsed, colorParsed]) {
        if (!isEmpty(config)) {
          include.add(config.quantity)
          for (const extra of config.extras) {
            include.add(extra)
          }
        }
      }
      return {include: [...include]}
    }, [xParsed, yParsed, colorParsed])

    useEffect(() => {
      setLoadingData(true)
    }, [required, pagination])

    const hitsCallback = useCallback(() => {
      setLoadingData(false)
    }, [])

    // Fetch the data using the useHits hook that automatically applies the
    // existing filters. We filter out data that is invalid (e.g. no values or
    // incompatible sizes between x/y/color). TODO: The API should support an
    // "exists" query that could be used to return hits that actually have the
    // requested values.  This way we would get a better match for the query size
    // and we would not need to manually validate and check the results.
    const hits = useHits(id, required, pagination, hitsCallback)
    const dataRaw = useMemo(() => {
      if (!hits || error) return
      const x = []
      const y = []
      const color = colorParsed.path ? [] : undefined
      const id = []
      for (const hit of hits) {
        const {hitData, error, nPoints} = getData(hit, xParsed?.path, yParsed?.path, colorParsed?.path, discrete)
        if (error || !nPoints) continue
        for (const i of range(nPoints)) {
          x.push(hitData.x[i])
          y.push(hitData.y[i])
          if (colorParsed.path) color.push(hitData.color?.[i])
          id.push(hit.entry_id)
        }
      }
      return {x, y, color, id}
    }, [discrete, hits, xParsed.path, yParsed.path, colorParsed.path, error])

    // Perform unit conversion, report errors
    const data = useMemo(() => {
      if (!dataRaw) return
      const x =
        xAxis.dtype === DType.Timestamp
          ? dataRaw.x
          : new Quantity(dataRaw.x, storageUnitX).to(xAxis.unit).value()
      const y =
        yAxis.dtype === DType.Timestamp
          ? dataRaw.y
          : new Quantity(dataRaw.y, storageUnitY).to(yAxis.unit).value()
      const color =
        dataRaw.color &&
        (discrete
          ? dataRaw.color
          : new Quantity(dataRaw.color, storageUnitColor)
              .to(colorAxis.unit)
              .value())
      return {x, y, color, id: dataRaw.id}
    }, [
      dataRaw,
      xAxis.dtype,
      xAxis.unit,
      storageUnitX,
      yAxis.dtype,
      yAxis.unit,
      storageUnitY,
      discrete,
      storageUnitColor,
      colorAxis.unit,
    ])

    const handleEdit = useCallback(() => {
      setWidget((old) => {
        return {...old, editing: true}
      })
    }, [setWidget])

    const handleDragModeChanged = useCallback(
      (event, value) => {
        if (value !== null) {
          setWidget((old) => ({...old, drag_mode: value}))
        }
      },
      [setWidget],
    )

    const handleResetClick = useCallback(() => {
      canvas.current.reset()
    }, [])

    const handleFloat = useCallback(() => {
      // The current layout needs to be saved, because the DOM change will
      // cause it to be lost.
      canvas.current?.saveLayout()
      setFloat((old) => !old)
    }, [])

    const handleSelected = useCallback(
      (data) => {
        const range = data?.range
        if (!range) return
        setXFilter({
          gte: new Quantity(range.x[0], xAxis.unit),
          lte: new Quantity(range.x[1], xAxis.unit),
        })
        setYFilter({
          gte: new Quantity(range.y[0], yAxis.unit),
          lte: new Quantity(range.y[1], yAxis.unit),
        })
        onSelected?.(data)
      },
      [setXFilter, xAxis.unit, setYFilter, yAxis.unit, onSelected],
    )

    const handleDeselect = useCallback(() => {
      onSelected?.(undefined)
    }, [onSelected])

    const actions = useMemo(() => {
      return (
        <>
          <StyledToggleButtonGroup
            size='small'
            value={drag_mode}
            exclusive
            onChange={handleDragModeChanged}
          >
            <ToggleButton value='zoom'>
              <Tooltip title='Zoom'>
                <SearchIcon fontSize='small' />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value='pan'>
              <Tooltip title='Pan'>
                <PanToolIcon fontSize='small' />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value='select'>
              <Tooltip title='Select region to create a filter'>
                <CropFreeIcon fontSize='small' />
              </Tooltip>
            </ToggleButton>
          </StyledToggleButtonGroup>
          <Divider flexItem orientation='vertical' className={styles.divider} />
          <Action tooltip='Reset view' onClick={handleResetClick}>
            <ReplayIcon fontSize='small' />
          </Action>
          <Action tooltip='Toggle fullscreen' onClick={handleFloat}>
            <FullscreenIcon fontSize='small' />
          </Action>
        </>
      )
    }, [
      drag_mode,
      handleDragModeChanged,
      handleResetClick,
      handleFloat,
      styles,
    ])

    const handleNavigated = useCallback(() => {
      setFloat(false)
    }, [])

    let component
    if (error) {
      component = (
        <Alert severity='error' className={styles.alert}>
          {error}
        </Alert>
      )
    } else {
      component = (
        <PlotScatter
          data={data}
          xAxis={xAxis}
          yAxis={yAxis}
          colorAxis={colorAxis}
          discrete={discrete}
          autorange={autorange}
          onSelected={handleSelected}
          onDeselect={handleDeselect}
          dragMode={drag_mode}
          onNavigateToEntry={handleNavigated}
          data-testid={id}
          ref={canvas}
        />
      )
    }

    return (
      <Floatable className={className} float={float} onFloat={handleFloat}>
        <Widget
          id={id}
          title={title || 'Scatter plot'}
          description={description}
          onEdit={handleEdit}
          actions={actions}
          className={styles.widget}
        >
          {component}
        </Widget>
      </Floatable>
    )
  },
)

WidgetScatterPlot.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string,
  description: PropTypes.string,
  x: PropTypes.object,
  y: PropTypes.object,
  markers: PropTypes.object,
  size: PropTypes.number,
  autorange: PropTypes.bool,
  drag_mode: PropTypes.string,
  className: PropTypes.string,
  onSelected: PropTypes.func,
}

export const schemaWidgetScatterPlot = schemaWidget.shape({
  x: schemaAxis.required('Quantity for the x axis is required.'),
  y: schemaAxis.required('Quantity for the y axis is required.'),
  markers: schemaMarkers,
  size: number().integer().required('Size is required.'),
  autorange: bool(),
})
