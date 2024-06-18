import {useCallback, useMemo} from 'react'

import useLocalState from '../../../hooks/useLocalState'
import * as units from '../../units/units'
import {parseUnitString} from '../../units/units'
import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'
import Text, {DynamicTextProps, TextProps} from './Text'

export type NumeralProps = {
  /**
   * The options to format the number for display. If editable is true,
   * the number with be formatted with a predefined format
   * that uses scientific format for numbers smaller than 1e-12 and larger
   * than 1e12. The editable number will be formatted with a maximum of
   * 16 significant digits.
   */
  options?: Intl.NumberFormatOptions
} & PrimitiveProps<number | undefined> &
  Omit<TextProps, 'value' | 'onChange' | 'onSubmit' | 'onInputChange'>

export type DynamicNumeralProps = Omit<
  Pick<NumeralProps, keyof DynamicTextProps | 'options'>,
  'value'
> &
  Pick<DynamicPrimitiveProps<number | undefined>, 'value'>

const scientificEditableFormat = Intl.NumberFormat(undefined, {
  notation: 'scientific',
  useGrouping: false,
  maximumSignificantDigits: 16,
}).format
const standardEditableFormat = Intl.NumberFormat(undefined, {
  useGrouping: false,
  maximumSignificantDigits: 16,
}).format

/**
 * A primitive to display and edit numbers.
 */
export default function Numeral({options, ...props}: NumeralProps) {
  const {
    value,
    onChange,
    onError,
    unit,
    displayUnit: displayUnitOrUndefined,
    onDisplayUnitChange,
    displayUnitLocked,
    ...textProps
  } = useProps(props)
  const {editable} = textProps
  const displayUnit = displayUnitOrUndefined || unit
  const displayFormat = useMemo(
    () =>
      Intl.NumberFormat(undefined, options || {maximumSignificantDigits: 12})
        .format,
    [options],
  )
  const format = useCallback(
    (value: number | undefined, displayUnit?: string) => {
      if (value === undefined) {
        return ''
      }
      if (displayUnit) {
        value = units.unit(value, unit).to(displayUnit).toNumber()
      }
      if (editable) {
        const absValue = Math.abs(value)
        if (absValue !== 0 && (absValue < 1e-12 || absValue > 1e12)) {
          return scientificEditableFormat(value)
        } else {
          return standardEditableFormat(value)
        }
      }
      return displayFormat(value)
    },
    [displayFormat, editable, unit],
  )
  const transformToTextValue = useCallback(
    (value: number | undefined) => {
      return format(value, displayUnit)
    },
    [format, displayUnit],
  )

  const [textValue, setTextValue] = useLocalState(value, {
    transform: transformToTextValue,
  })
  const validate = useCallback(
    (textValue: string | undefined) => {
      if (!textValue) {
        onChange?.(undefined)
        return
      }
      if (unit) {
        const {
          value: unitValue,
          error,
          containsUnit,
        } = parseUnitString(textValue, displayUnit)
        if (error || unitValue === undefined) {
          onError?.(error)
          return
        }
        let changedUnit
        if (containsUnit) {
          changedUnit = unitValue.formatUnits()
          if (!displayUnitLocked) {
            onDisplayUnitChange?.(changedUnit)
          }
        }
        onError?.(undefined)
        const changedValue = unitValue.to(unit).toNumber()
        onChange?.(changedValue)
        setTextValue(format(changedValue, changedUnit))
      } else {
        const numberValue = Number(textValue)
        if (Number.isNaN(numberValue)) {
          onError?.('Invalid number')
        } else {
          onError?.(undefined)
          onChange?.(numberValue)
        }
      }
    },
    [
      onError,
      onChange,
      unit,
      displayUnit,
      displayUnitLocked,
      onDisplayUnitChange,
      format,
      setTextValue,
    ],
  )

  const handleTextInputChange = useCallback(
    (textValue: string) => {
      setTextValue(textValue)
    },
    [setTextValue],
  )

  const handleTextSubmit = useCallback(
    (textValue: string) => {
      validate(textValue)
    },
    [validate],
  )

  return (
    <Text
      value={textValue}
      onInputChange={handleTextInputChange}
      onSubmit={handleTextSubmit}
      {...textProps}
    />
  )
}
