import {useCallback, useMemo, useState} from 'react'

import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'
import Text, {DynamicTextProps, TextProps} from './Text'

export type NumeralProps = {
  options?: Intl.NumberFormatOptions
} & PrimitiveProps<number | undefined> &
  Omit<TextProps, 'value' | 'onChange'>

export type DynamicNumeralProps = Omit<
  Pick<NumeralProps, keyof DynamicTextProps | 'options'>,
  'value'
> &
  Pick<DynamicPrimitiveProps<number | undefined>, 'value'>

/**
 * A primitive to display and edit numbers.
 */
export default function Numeral({options, ...props}: NumeralProps) {
  const {value, onChange, onError, ...textProps} = useProps(props)
  const {editable} = textProps
  const numberFormat = useMemo(
    () =>
      Intl.NumberFormat(undefined, options || {maximumSignificantDigits: 12})
        .format,
    [options],
  )
  const format = useCallback(
    (value: number | undefined) => {
      if (value === undefined) {
        return ''
      }
      if (editable) {
        return value.toString()
      }
      return numberFormat(value)
    },
    [numberFormat, editable],
  )
  const [stringValue, setStringValue] = useState(format(value))

  const handleChange = useCallback(
    (stringValue: string | undefined) => {
      if (!stringValue) {
        onChange?.(undefined)
      } else {
        const numberValue = Number(stringValue)
        if (Number.isNaN(numberValue)) {
          onError?.('Invalid number')
        } else {
          onError?.(undefined)
          onChange?.(numberValue)
        }
      }
      setStringValue(stringValue || '')
    },
    [onChange, onError],
  )

  return <Text value={stringValue} onChange={handleChange} {...textProps} />
}
