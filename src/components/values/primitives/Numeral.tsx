import {FilledInput, Stack} from '@mui/material'
import {isNil} from 'lodash-es'
import {
  FocusEvent,
  ReactNode,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import useDebounce from '../../../hooks/useDebounce'
import useLatest from '../../../hooks/useLatest'
import useLocalState from '../../../hooks/useLocalState'
import {Unit} from '../../../legacy/components/units/Unit'
import {parse} from '../../../legacy/components/units/common'
import {unit as MathJSUnit} from '../../units/units'
import * as units from '../../units/units'
import {ValueFormControl} from '../containers/ContainerControl'
import {ControlProps} from '../containers/ContainerProps'
import DisplayString from '../utils/DisplayString'
import UnitSelectNumeral from '../utils/UnitSelectNumeral'
import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'
import {TextProps} from './Text'

function TextNumeral({
  displayValue,
  displayStringProps,
  inputRef,
  inputProps,
  submitOnTypingDelay = 500,
  table,
  unitElement,
  ...props
}: TextProps & {unitElement?: ReactNode}) {
  const {
    edit,
    editable,
    error,
    onChange,
    placeholder,
    value,
    fullWidth,
    onBlur,
    onFocus,
    onSubmit,
    label,
    labelActions,
    actions,
    copyable,
    inputId,
    componentProps,
    sx,
  } = useProps<TextProps & ControlProps>(props)
  const showEdit = edit === undefined ? editable : edit

  const handleSubmit = useCallback(() => {
    onSubmit?.(value || '')
  }, [onSubmit, value])

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(event.target.value)
    },
    [onChange],
  )

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLInputElement>) => {
      handleSubmit()
      onBlur?.(event)
    },
    [onBlur, handleSubmit],
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        handleSubmit()
      }
    },
    [handleSubmit],
  )

  useDebounce(
    () => {
      if (submitOnTypingDelay >= 0) {
        handleSubmit()
      }
    },
    submitOnTypingDelay < 0 ? 2 ** 31 - 1 : submitOnTypingDelay,
    [handleSubmit],
  )

  const primitiveElement = showEdit ? (
    <FilledInput
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      onKeyDown={handleKeyDown}
      fullWidth={fullWidth}
      sx={{
        minWidth: 229,
        ...sx,
      }}
      size='small'
      endAdornment={actions}
      inputRef={inputRef}
      id={inputId}
      {...inputProps}
      {...componentProps}
    />
  ) : (
    <DisplayString
      variant='body1'
      placeholder={placeholder}
      tooltip={displayValue && value}
      {...displayStringProps}
      sx={{
        marginTop: label ? 2 : 0,
        padding: '2px 0 2px',
        ...sx,
      }}
      color={error ? 'error' : 'text.primary'}
      endAdornment={actions}
      copyValue={copyable && value ? value : undefined}
      aria-labelledby={inputId && `${inputId}-label`}
    >
      {displayValue || value || ''}
    </DisplayString>
  )

  return (
    <ValueFormControl
      variant={showEdit ? 'filled' : 'standard'}
      fullWidth={fullWidth}
      hiddenLabel={label === undefined}
      error={error}
      onBlur={handleBlur}
      onFocus={onFocus}
      size='small'
      margin='none'
      label={label}
      labelActions={labelActions}
      // The unit is rendered in the same row as the value, so that label and
      // helper text do not affect their alignment. When displaying, align the
      // text baselines; when editing, both are inputs of the same height.
      rowSx={{
        alignItems: showEdit ? 'center' : 'baseline',
        gap: showEdit ? 0 : 1,
      }}
    >
      {primitiveElement}
      {unitElement}
    </ValueFormControl>
  )
}

/**
 * Formats a number to a string.
 *
 * This function converts a number to a precision of 15 digits, then removes unnecessary
 * trailing zeros and cleans up edge cases with decimal points and scientific notation.
 *
 * @param value - The number to format
 * @returns The formatted number as a string with trailing zeros removed
 *
 * @example
 * ```ts
 * fixDigits(1.23000) // Returns "1.23"
 * fixDigits(1.23e10) // Returns "1.23e10"
 * fixDigits(1.000000000000001) // Returns "1"
 * ```
 */
function format(value: number) {
  return value
    .toPrecision(15)
    .replace(/0+(e|$)/, '$1')
    .replace(/\.$/, '')
    .replace(/\.e/, 'e')
}

export type NumeralProps = {
  /**
   * The options to format the number for display. If edit/editable is true,
   * the number with be formatted with a predefined format
   * that uses scientific format for numbers smaller than 1e-12 and larger
   * than 1e12. The editable number will be formatted with a maximum of
   * 16 significant digits.
   */
  options?: Intl.NumberFormatOptions
} & PrimitiveProps<number | undefined> &
  Omit<TextProps, 'value' | 'onChange' | 'onSubmit' | 'onInputChange'>

export type DynamicNumeralProps = DynamicPrimitiveProps &
  Pick<
    PrimitiveProps,
    'unit' | 'displayUnit' | 'displayUnitLocked' | 'hiddenUnit'
  > &
  Pick<NumeralProps, 'options'>

/**
 * A primitive to display and edit numbers (with units).
 */
export default function Numeral({options, ...props}: NumeralProps) {
  const {
    value,
    onChange,
    fullWidth,
    unit,
    hiddenUnit,
    validate: customValidate,
    displayUnit: controlledDisplayUnit,
    onDisplayUnitChange,
    displayUnitLocked: controlledDisplayUnitLocked,
    onDisplayUnitLockedChange,
    ...textProps
  } = useProps(props)
  const [inputValue, setInputValue] = useState<string | undefined>(
    isNil(value) || isNaN(value) ? '' : format(value),
  )
  const {onError, editable, edit, error} = textProps
  const showEdit = edit === undefined ? editable : edit
  const previousValue = useRef('')
  const previousNumber = useRef<number>()
  const previousNumberPart = useRef<string>('')
  const errorLatest = useLatest(error)
  const [displayUnit, setDisplayUnit] = useLocalState(
    controlledDisplayUnit || unit,
    {
      onChange: onDisplayUnitChange,
    },
  )

  const dimension = useMemo(() => {
    return unit ? new Unit(unit).dimension() : undefined
  }, [unit])

  const displayUnitObject = useMemo(() => {
    return displayUnit ? new Unit(displayUnit) : undefined
  }, [displayUnit])

  const [displayUnitLocked, setDisplayUnitLocked] = useLocalState(
    controlledDisplayUnitLocked === undefined
      ? true
      : controlledDisplayUnitLocked,
    {
      onChange: onDisplayUnitLockedChange,
    },
  )

  const previousUnitLabel = useRef(displayUnitObject?.label())

  const getStoredValue = useCallback(
    (value: number | undefined, displayUnit: string) => {
      const valueInBaseUnit =
        isNil(value) || isNil(unit)
          ? value
          : MathJSUnit(value, displayUnit).to(unit).toNumber()
      return isNil(valueInBaseUnit)
        ? valueInBaseUnit
        : Number(format(valueInBaseUnit))
    },
    [unit],
  )

  // Given the text input, returns a the extracted number, unit and possible errors.
  const parseInput = useCallback(
    (input: string) => {
      // Empty input sets the value to undefined
      if (!input?.trim()) {
        previousNumberPart.current = ''
        return {value: undefined, error: undefined}
      }

      // Try to parse the quantity. Value is required, unit is optional.
      const {
        unit: parsedUnit,
        value,
        valueString,
        error,
      } = parse(input, {dimension, requireValue: true})

      previousNumberPart.current = valueString || ''
      if (parsedUnit) previousUnitLabel.current = parsedUnit.label()
      if (error) return {error}
      if (Number.isNaN(value)) return {error: 'Invalid number'}
      return {value: value, error: undefined, unit: parsedUnit}
    },
    [dimension],
  )

  // Whenever a new value arrives or the units change, change the text accordingly. If the
  // field is associated with a unit and the same numerical value as set previously comes
  // back with the same unit, preserve the formatting by reusing the saved input text.
  // Fields that do not have a unit simply take in the new value. Note that we use
  // useLayoutEffect here to avoid flickering when the value changes during the first
  // load.
  useLayoutEffect(() => {
    let inputValue
    if (!isNil(unit)) {
      if (displayUnitLocked) {
        let newVal
        if (
          !isNil(value) &&
          value === previousNumber.current &&
          displayUnitObject?.label() === previousUnitLabel.current
        ) {
          newVal = previousNumberPart.current
        } else if (isNil(value) || isNaN(value)) {
          newVal = ''
        } else if (displayUnit) {
          newVal = MathJSUnit(value, unit)
            .to(displayUnit as string)
            .toNumber()
            .toString()
        }
        previousUnitLabel.current = displayUnitObject?.label()
        previousNumber.current = value
        previousNumberPart.current = newVal as string
        inputValue = newVal && format(Number(newVal))
      }
    } else {
      inputValue = isNil(value) || isNaN(value) ? '' : String(value)
    }

    const parsedInput = parseInput(inputValue || '')
    const {value: number, error} = parsedInput
    const newUnit = parsedInput.unit?.label() || displayUnit

    if (error) {
      onError?.(error)
    } else {
      const storedValue = getStoredValue(number, newUnit)
      if (customValidate) {
        const validationResult = customValidate(storedValue as number)
        if (validationResult.error) {
          onError?.(validationResult.error)
        }
      }
    }

    previousValue.current = inputValue as string
    setInputValue(inputValue as string)
  }, [
    value,
    displayUnitObject,
    displayUnit,
    unit,
    displayUnitLocked,
    customValidate,
    getStoredValue,
    onError,
    parseInput,
  ])

  // Handler for when the user input is to be submitted to the archive
  const handleSubmit = useCallback(
    (inputValue: string) => {
      // If the input has not been changed meaningfully, do nothing.
      const trimmed = inputValue?.trim()
      if (trimmed === previousValue.current) {
        return
      }

      // Store the new value in a ref, reset errors
      previousValue.current = trimmed
      onError?.(undefined)

      // Try to interpret the value, if a meaningful value was returned, send the
      // new value in a normalized form to the handler.
      const parsedInput = parseInput(trimmed)
      const {value: number, error} = parsedInput
      const newUnit = parsedInput.unit?.label() || displayUnit

      if (error) {
        onError?.(error)
      } else {
        const storedValue = getStoredValue(number, newUnit)
        if (customValidate) {
          const validationResult = customValidate(storedValue as number)
          if (validationResult.error) {
            onError?.(validationResult.error)
          } else {
            setInputValue(previousNumberPart.current)
            if (onChange) {
              previousNumber.current = storedValue as number
              const numberStoredValue = Number(storedValue)
              onChange(isNaN(numberStoredValue) ? undefined : numberStoredValue)
              if (newUnit) setDisplayUnit(newUnit)
            }
          }
        } else {
          setInputValue(previousNumberPart.current)
          if (onChange) {
            previousNumber.current = storedValue as number
            const numberStoredValue = Number(storedValue)
            onChange(isNaN(numberStoredValue) ? undefined : numberStoredValue)
            if (newUnit) setDisplayUnit(newUnit)
          }
        }
      }
    },
    [
      onError,
      parseInput,
      displayUnit,
      onChange,
      getStoredValue,
      setDisplayUnit,
      customValidate,
    ],
  )

  const handleDisplayUnitChange = useCallback(
    (changedDisplayUnit: string) => {
      if (!displayUnitLocked) {
        onChange?.(
          units
            .unit(
              units
                .unit(value as number, unit)
                .to(displayUnit)
                .toNumber(),
              changedDisplayUnit,
            )
            .to(unit)
            .toNumber(),
        )
      }
      setDisplayUnit?.(changedDisplayUnit)
    },
    [displayUnitLocked, value, onChange, unit, displayUnit, setDisplayUnit],
  )

  const handleError = useCallback(
    (changedError: string | undefined) => {
      if (errorLatest.current || changedError !== undefined) {
        onError?.(changedError)
      }
    },
    [onError, errorLatest],
  )

  const showUnit = (unit || displayUnit) && !hiddenUnit

  return (
    <Stack direction='row' width={fullWidth ? '100%' : undefined}>
      <TextNumeral
        fullWidth={showEdit}
        value={inputValue}
        onChange={setInputValue}
        onSubmit={handleSubmit}
        {...textProps}
        submitOnTypingDelay={-1}
        unitElement={
          showUnit && (
            <UnitSelectNumeral
              label={undefined}
              unit={unit}
              displayUnit={displayUnit}
              displayUnitLocked={showEdit ? displayUnitLocked : undefined}
              onDisplayUnitChange={handleDisplayUnitChange}
              onDisplayUnitLockedChange={setDisplayUnitLocked}
              onError={handleError}
              variant={showEdit ? 'edit' : 'standard'}
            />
          )
        }
      />
    </Stack>
  )
}
