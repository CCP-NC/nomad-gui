import {
  SxProps as MuiSxProps,
  Slider as SliderMUI,
  Stack,
  Theme,
} from '@mui/material'
import React, {
  SyntheticEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import useLocalState from '../../../hooks/useLocalState'
import * as units from '../../units/units'
import Unit from '../utils/UnitSelectNumeral'
import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'
import {TextProps} from './Text'
import useLatest from '../../../hooks/useLatest'

export type SliderProps = {
  /** Lower bound of the slider (in base unit) */
  min: number
  /** Upper bound of the slider (in base unit) */
  max: number
  /** Step size for the slider */
  step?: number
  /** Function to format the slider's value label */
  valueLabelFormat?: (value: number) => string
} & PrimitiveProps<number | undefined> &
  Omit<TextProps, 'value' | 'onChange' | 'onSubmit' | 'onInputChange'>

export type DynamicSliderProps = DynamicPrimitiveProps &
  Pick<SliderProps, 'min' | 'max' | 'step'> &
  Pick<PrimitiveProps, 'unit' | 'displayUnit'>

const formatNumber = (value: number): string => {
  const absValue = Math.abs(value)
  if (absValue === 0) return '0'
  if (absValue < 0.001 || absValue >= 1000) return value.toExponential(2)
  return Number(value.toPrecision(6)).toString()
}

export default function Slider(props: SliderProps) {
  const {
    min,
    max,
    value,
    onChange,
    onError,
    editable,
    edit,
    unit,
    error,
    displayUnit: controlledDisplayUnit,
    onDisplayUnitChange,
    fullWidth,
    sx,
    valueLabelFormat: _propValueLabelFormat,
    ...sliderProps
  } = useProps(props)

  const showEdit = edit === undefined ? editable : edit
  const [displayUnit, setDisplayUnit] = useLocalState(
    controlledDisplayUnit || unit || '',
    {
      onChange: onDisplayUnitChange,
    },
  )

  const convertedValues = useMemo(() => {
    const val = value !== undefined ? value : min
    const baseUnit = unit || ''
    const targetUnit = displayUnit || ''
    return {
      initialValueDisplay: baseUnit
        ? units.unit(val, baseUnit).to(targetUnit).toNumber()
        : val,
      minDisplay: baseUnit
        ? units.unit(min, baseUnit).to(targetUnit).toNumber()
        : min,
      maxDisplay: baseUnit
        ? units.unit(max, baseUnit).to(targetUnit).toNumber()
        : max,
    }
  }, [value, min, max, unit, displayUnit])

  const [localValueDisplay, setLocalValueDisplay] = useState(
    convertedValues.initialValueDisplay,
  )

  useEffect(() => {
    setLocalValueDisplay(convertedValues.initialValueDisplay)
    if (value !== undefined && (value < min || value > max)) {
      onError?.(
        'Value is out of range and will be clamped into the slider range.',
      )
    }
  }, [convertedValues.initialValueDisplay, value, min, max, onError])

  const latestOnChange = useLatest(onChange)

  const handleSliderChange = useCallback(
    (event: Event, newValue: number | number[]) => {
      if (typeof newValue === 'number') setLocalValueDisplay(newValue)
    },
    [],
  )

  // this is for situations when the value is coming from the parent. Nevertheless, SliderMUI clamps the value to
  // the range of min--max and this will never throw 'error' on sliderChange events.
  const validateValue = (value: number, min: number, max: number) => {
    if (value < min) {
      return {error: `Value must be at least ${min}`}
    }
    if (value > max) {
      return {error: `Value must not exceed ${max}`}
    }
    return {value}
  }

  const handleSliderChangeCommitted = useCallback(
    (event: SyntheticEvent | Event, newValue: number | number[]) => {
      if (typeof newValue === 'number') {
        const baseUnit = unit || ''
        const targetUnit = displayUnit || ''
        const baseValue = baseUnit
          ? units.unit(newValue, targetUnit).to(baseUnit).toNumber()
          : newValue
        const validation = validateValue(baseValue, min, max)
        if (!validation?.error) {
          latestOnChange.current?.(baseValue)
        } else {
          onError?.(validation.error)
        }
      }
    },
    [displayUnit, unit, min, max, onError, latestOnChange],
  )

  const formatValueLabel = useCallback(
    (val: number) =>
      displayUnit ? `${formatNumber(val)} ${displayUnit}` : formatNumber(val),
    [displayUnit],
  )

  const mergedSx: MuiSxProps<Theme> = {
    ...sx,
    '& .MuiSlider-track': {border: error ? '2px solid red' : 'none'},
    '& .MuiSlider-rail': {border: error ? '2px solid red' : 'none'},
  }

  return (
    <Stack
      direction='row'
      alignItems='center'
      spacing={2}
      sx={{width: fullWidth ? '100%' : undefined}}
    >
      <SliderMUI
        value={localValueDisplay}
        min={convertedValues.minDisplay}
        max={convertedValues.maxDisplay}
        onChange={handleSliderChange}
        onChangeCommitted={handleSliderChangeCommitted}
        valueLabelDisplay='auto'
        valueLabelFormat={formatValueLabel}
        disabled={!showEdit}
        sx={mergedSx}
        {...sliderProps}
      />
      {unit && (
        <Unit
          unit={unit}
          displayUnit={displayUnit}
          onDisplayUnitChange={(newDisplayUnit: string) =>
            setDisplayUnit(newDisplayUnit)
          }
          variant={showEdit ? 'edit' : 'standard'}
        />
      )}
    </Stack>
  )
}
