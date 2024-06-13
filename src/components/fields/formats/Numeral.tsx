import {Input} from '@mui/material'
import React, {ChangeEvent, useCallback, useMemo, useState} from 'react'

import Control from '../../Control'
import DisplayString from '../../DisplayString'
import useUnit, {UnitContextValue} from '../../values/units/useUnit'
import useProps from '../utils/useProps'
import {DType, formatNumber} from '../utils/utils'
import {FormatProps} from './format'

type NumeralProps = FormatProps & {
  /**
   * To display the number in scientific notation.
   */
  variant?: 'default' | 'scientific' | 'separators'
  /**
   * Determines the total number of decimals
   */
  decimals?: number
}

/**
 * A component to display and format the numbers.
 * The parsing and validation is done on the text value provided by the Value context.
 */
const Numeral = React.memo(function Numeral(props: NumeralProps) {
  const {
    variant,
    value,
    onChange,
    error,
    helperText,
    placeholder,
    decimals,
    sx,
    editable,
  } = useProps<NumeralProps>(props)
  const {convert} = useUnit() as UnitContextValue
  const [internalError, setInternalError] = useState('')

  const formattedValue = useMemo(() => {
    const number = Number(value)
    if (isNaN(number)) {
      setInternalError('Invalid number')
      if (editable) {
        return value
      } else {
        return 'Invalid number'
      }
    }
    return formatNumber(
      convert(number),
      DType.Float,
      variant || 'default',
      decimals || 3,
    )
  }, [value, decimals, variant, editable, convert])

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(parseFloat(event.target.value))
      }
    },
    [onChange],
  )

  if (editable) {
    return (
      <Control
        className={'Format-root'}
        helperText={
          helperText ? helperText : internalError ? internalError : undefined
        }
        error={error || !!internalError}
      >
        <Input
          value={value}
          autoFocus
          onChange={handleChange}
          placeholder={placeholder}
          inputProps={{style: {padding: 0}}}
          error={!!error}
          fullWidth
          sx={sx}
        />
      </Control>
    )
  }

  return (
    <Control className={'Format-root'} error={error} helperText={helperText}>
      <DisplayString monospace sx={sx}>
        {formattedValue}
      </DisplayString>
    </Control>
  )
})

Numeral.displayName = 'Numeral'

export default Numeral
