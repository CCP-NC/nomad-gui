import {useCallback, useMemo, useState} from 'react'

import useProps from '../utils/useProps'
import FormatProps from './FormatProps'
import Text, {TextProps} from './Text'

type NumberProps = {
  options?: Intl.NumberFormatOptions
} & FormatProps<number> &
  Omit<TextProps, 'value' | 'onChange'>

/**
 * A format for numbers.
 */
export default function Numeral({options, ...props}: NumberProps) {
  const {value, onChange, onError, ...textProps} = useProps(props)
  const format = useMemo(
    () =>
      Intl.NumberFormat(undefined, options || {maximumSignificantDigits: 12})
        .format,
    [options],
  )
  const [stringValue, setStringValue] = useState(format(value))

  const handleChange = useCallback(
    (stringValue: string | undefined) => {
      const numberValue = Number(stringValue)
      if (Number.isNaN(numberValue)) {
        onError?.('Invalid number')
      } else {
        onError?.(undefined)
        onChange?.(numberValue)
      }
      setStringValue(stringValue || '')
    },
    [onChange, onError],
  )

  return <Text value={stringValue} onChange={handleChange} {...textProps} />
}
