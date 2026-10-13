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
import {Alert, Box, Tooltip} from '@mui/material'
import {darken, lighten} from '@mui/material/styles'
import {makeStyles, useTheme} from '@mui/styles'
import clsx from 'clsx'
import PropTypes from 'prop-types'
import React, {useCallback, useMemo, useState, useLayoutEffect} from 'react'
import {useResizeDetector} from 'react-resize-detector'

import {elementData} from '../../../elementData'
import {approxInteger} from '../../../utils'
import {getScaler} from '../../plotting/common'
import Placeholder from '../../visualization/Placeholder'
import {useSearchContext} from '../SearchContext'
import InputHeader from './InputHeader'
import InputTerms from './InputTerms'

/**
 * A single element in the periodic table.
 */
const useElementStyles = makeStyles((theme) => ({
  text: {
    fontFamily: theme.typography.fontFamily,
    fill: theme.palette.text.default,
    userSelect: 'none',
    pointerEvents: 'none',
  },
  rect: {
    transition: 'fill .15s ease',
    cursor: 'pointer',
    '&:hover': {
      filter: 'drop-shadow(0px 0px 2px rgb(0 0 0 / 0.4))',
    },
  },
  rectDisabled: {
    cursor: 'auto',
    '&:hover': {
      filter: 'unset',
    },
  },
  label: {
    fontSize: '1rem',
    fontWeight: 600,
  },
  labelCompact: {
    fontSize: '0.75rem',
    fontWeight: 600,
  },
  number: {
    fontSize: '0.58rem',
  },
  count: {
    fontSize: '0.58rem',
  },
}))

const Element = React.memo(
  ({
    x,
    y,
    width,
    height,
    element,
    selected,
    disabled,
    onClick,
    showStatistics,
    max,
    count,
    scale,
    compact,
  }) => {
    const styles = useElementStyles()
    const theme = useTheme()
    const scaler = useMemo(
      () => getScaler(scale, [0, max], [0.2, 1]),
      [scale, max],
    )
    const finalCount = useMemo(() => approxInteger(count || 0), [count])
    const finalScale = useMemo(() => scaler(count), [count, scaler])
    const disabledFinal = disabled && !selected
    const darkMode = theme.palette.mode == 'dark'
    const color = selected
      ? theme.palette.secondary.main
      : disabled
      ? theme.palette.FilledInput.bg
      : !showStatistics
      ? theme.palette.primary.light
      : darkMode
      ? darken(theme.palette.primary.main, 1 - finalScale)
      : lighten(theme.palette.primary.light, 1 - finalScale)
    const strokeColor = disabledFinal ? theme.palette.action.disabled : '#555'
    const textColor = selected
      ? 'white'
      : disabled
      ? theme.palette.text.disabled
      : theme.palette.text.primary

    const handleClick = useCallback(() => {
      if (disabledFinal) return
      onClick?.()
    }, [onClick, disabledFinal])

    return (
      <Tooltip title={element.name}>
        <g>
          <rect
            data-testid={element.name}
            x={x}
            y={y}
            width={width}
            height={height}
            stroke={strokeColor}
            strokeWidth={1}
            fill={color}
            className={clsx(styles.rect, disabledFinal && styles.rectDisabled)}
            onClick={handleClick}
          />
          <text
            x={x + 0.5 * width}
            y={y + 0.53 * height}
            fill={textColor}
            textAnchor='middle'
            dominantBaseline='middle'
            className={clsx(styles.text, compact ? styles.labelCompact : styles.label)}
          >
            {element.symbol}
          </text>
          {!compact && (
            <text
              x={x + 0.04 * width}
              y={y + 0.03 * height}
              fill={textColor}
              textAnchor='start'
              dominantBaseline='hanging'
              className={clsx(styles.text, styles.number)}
            >
              {element.number}
            </text>
          )}
          {!compact && showStatistics && (
            <text
              x={x + 0.95 * width}
              y={y + 0.93 * height}
              fill={textColor}
              textAnchor='end'
              dominantBaseline='auto'
              className={clsx(styles.text, styles.number)}
            >
              {finalCount}
            </text>
          )}
        </g>
      </Tooltip>
    )
  },
)

Element.propTypes = {
  x: PropTypes.number.isRequired,
  y: PropTypes.number.isRequired,
  width: PropTypes.number.isRequired,
  height: PropTypes.number.isRequired,
  element: PropTypes.object.isRequired,
  max: PropTypes.number,
  count: PropTypes.number,
  scale: PropTypes.string,
  selected: PropTypes.bool,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  showStatistics: PropTypes.bool,
  compact: PropTypes.bool,
}

/**
 * Displays an interactive periodic table.
 */
const usePeriodicTableStyles = makeStyles((theme) => ({
  root: {
    minHeight: 0, // added min-height: 0 to prevent relayouting when within flexbox
    flexGrow: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  container: {
    position: 'absolute',
    top: theme.spacing(-1.5),
    left: '10%',
    right: '20%',
    textAlign: 'center',
  },
}))
const exclusiveOptions = {
  true: {label: 'only compositions that exclusively contain these atoms'},
}

export const PeriodicTable = React.memo(
  ({
    options,
    selected,
    onChange,
    visible,
    scale,
    showStatistics,
    showExclusive,
    className,
    'data-testid': testID = 'periodictable',
  }) => {
    const styles = usePeriodicTableStyles()
    const {height: heightRef, width, ref} = useResizeDetector()
    const [validSize, setValidSize] = useState({})

    // Read the initial size synchronously before the first paint so that the
    // elements are drawn without waiting for the resize observer.
    useLayoutEffect(() => {
      const {clientWidth, clientHeight} = ref.current || {}
      if (clientWidth && clientHeight) {
        setValidSize({width: clientWidth, height: clientHeight})
      }
    }, [ref])

    // The latest valid size is stored and used, since upon the changing route,
    // the size of the component goes to zero causing unwanted flickering.
    useLayoutEffect(() => {
      if (heightRef && width) {
        setValidSize({width: width, height: heightRef})
      }
    }, [heightRef, width])

    const max = useMemo(() => {
      return options
        ? Math.max(
            ...Object.entries(options)
              .filter(([key]) => !selected?.has(key))
              .map(([, count]) => count),
          )
        : 0
    }, [options, selected])

    const padding = 1
    const margin = 3
    const cellWidth = (validSize.width - 2 * padding - 17 * margin) / 18
    const cellHeight = (validSize.height - 2 * padding - 9 * margin) / 10
    const compact = cellWidth < 32

    return (
      <div
        ref={ref}
        className={clsx(styles.root, className)}
        data-testid={testID}
      >
        <svg
          width='100%'
          height='100%'
          viewBox={`0 0 ${validSize.width || 0} ${validSize.height || 0}`}
          shapeRendering='optimizeSpeed'
          textRendering='optimizeSpeed'
        >
          {validSize.width && validSize.height &&
            elementData.map((element) => (
              <Element
                key={element.name}
                element={element}
                disabled={!options[element.symbol]}
                onClick={() => onChange(element.symbol)}
                selected={selected?.has(element.symbol)}
                max={max}
                count={options[element.symbol]}
                scale={scale}
                x={padding + (element.xpos - 1) * (cellWidth + margin)}
                y={padding + (element.ypos - 1) * (cellHeight + margin)}
                width={cellWidth}
                height={cellHeight}
                showStatistics={showStatistics}
                compact={compact}
              />
            ))}
        </svg>
        <div className={styles.container}>
          {showExclusive && (
            <InputTerms
              visible={visible}
              searchQuantity='exclusive'
              options={exclusiveOptions}
              showInput={false}
              showHeader={false}
              showStatistics={false}
            />
          )}
        </div>
      </div>
    )
  },
)

PeriodicTable.propTypes = {
  options: PropTypes.object,
  selected: PropTypes.object,
  onChange: PropTypes.func,
  scale: PropTypes.string,
  showStatistics: PropTypes.bool,
  showExclusive: PropTypes.bool,
  height: PropTypes.string,
  className: PropTypes.string,
  'data-testid': PropTypes.string,
}

/**
 * Periodic table that directly shows the targeted quantity along with some
 * extra controls.
 */
const InputPeriodicTable = React.memo(
  ({
    searchQuantity,
    title,
    description,
    visible,
    scale = 'linear',
    onChangeScale,
    showHeader = true,
    showStatistics = true,
    height,
    aspectRatio,
    aggId = 'default',
    className,
    'data-testid': testID = 'input-periodic-table',
  }) => {
    const {
      useSearchQuantityDefinition,
      useAgg,
      useFilterState,
      useIsStatisticsEnabled,
    } = useSearchContext()
    const {
      searchQuantityDefinition,
      loading: loadingDefinition,
      error: errorDefinition,
    } = useSearchQuantityDefinition(searchQuantity)
    const isStatisticsEnabled = useIsStatisticsEnabled()
    showStatistics = isStatisticsEnabled && showStatistics
    const [filter, setFilter] = useFilterState(searchQuantity)

    // When an aspect ratio is given, the height is set inline from the
    // container width. We can't rely on CSS `aspect-ratio` or padding-top
    // percentages here because in flex/grid parents those resolve to 0 during
    // the parent's intrinsic sizing pass, leaving the Grid item too short. The
    // width is read synchronously before the first paint so that the space is
    // reserved immediately, and the resize observer handles later changes.
    const {width: observedWidth, ref: aspectRef} = useResizeDetector({
      handleHeight: false,
    })
    const [initialWidth, setInitialWidth] = useState()
    useLayoutEffect(() => {
      if (aspectRatio && aspectRef.current) {
        setInitialWidth(aspectRef.current.clientWidth)
      }
    }, [aspectRatio, aspectRef])
    const aspectWidth = observedWidth || initialWidth
    const aspectHeight = aspectWidth ? aspectWidth / aspectRatio : 0

    // Determine the description and title
    const descFinal = description || searchQuantityDefinition?.description || ''
    const labelFinal = title || searchQuantityDefinition?.label

    const aggConfig = useMemo(() => ({type: 'terms'}), [])
    const agg = useAgg(
      searchQuantity,
      visible,
      aggId,
      aggConfig,
      !!searchQuantityDefinition,
    )
    const availableValues = useMemo(() => {
      const elementCountMap = {}
      agg?.data?.forEach((value) => {
        elementCountMap[value.value] = value.count
      })
      return elementCountMap
    }, [agg])

    const handleChange = useCallback(
      (element) => {
        setFilter((old) => {
          let newValues
          if (old) {
            const isSelected = old?.has(element)
            if (isSelected) {
              old.delete(element)
            } else {
              old.add(element)
            }
            newValues = new Set(old)
          } else {
            newValues = new Set([element])
          }
          return newValues
        })
      },
      [setFilter],
    )

    let component
    if (errorDefinition) {
      component = <Alert severity='error'>{error}</Alert>
    } else if (loadingDefinition || !agg) {
      component = (
        <Placeholder
          variant='rect'
          data-testid={`${testID}-placeholder`}
          margin={0}
        />
      )
    } else {
      component = (
        <PeriodicTable
          selected={filter}
          onChange={handleChange}
          options={availableValues}
          quantity={searchQuantity}
          visible={visible}
          scale={scale}
          showStatistics={showStatistics}
          aggId={aggId}
          height={height}
          showExclusive={searchQuantity == 'results.material.elements'}
        />
      )
    }

    return (
      <Box
        className={className}
        sx={{
          height: aspectRatio ? 'auto' : height || '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0, // added min-height: 0 to prevent relayouting when within flexbox
        }}
      >
        {showHeader ? (
          <InputHeader
            quantity={searchQuantity}
            label={labelFinal}
            description={descFinal}
            scale={scale}
            onChangeScale={onChangeScale}
            disableStatistics={!showStatistics}
            disableAggSize
          />
        ) : (
          <Box marginTop={1.5} />
        )}
        {aspectRatio ? (
          <Box
            ref={aspectRef}
            sx={{position: 'relative', width: '100%', height: aspectHeight}}
          >
            {component}
          </Box>
        ) : (
          component
        )}
      </Box>
    )
  },
)

InputPeriodicTable.propTypes = {
  searchQuantity: PropTypes.string,
  title: PropTypes.string,
  description: PropTypes.string,
  scale: PropTypes.string,
  onChangeScale: PropTypes.func,
  showHeader: PropTypes.bool,
  showStatistics: PropTypes.bool,
  visible: PropTypes.bool,
  anchored: PropTypes.bool,
  aggId: PropTypes.string,
  height: PropTypes.string,
  aspectRatio: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  className: PropTypes.string,
  'data-testid': PropTypes.string,
}

export default InputPeriodicTable
