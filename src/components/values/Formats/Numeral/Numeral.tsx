import {Input} from '@mui/material'
import React, {ChangeEvent, useCallback, useMemo, useState} from 'react'

import {SxProps} from '../../../../utils/types'
import Ellipsis from '../../Ellipsis/Ellipsis'
import useField from '../../Field/useField'
import useValue from '../../Value/useValue'
import useUnit, {UnitContextValue} from '../../units/useUnit'
import {DType, formatNumber} from '../../utils'
import EditableContainer from '../Text/EditableContainer'

type NumberValueProps = {
  /**
   * To display the number in scientific notation.
   */
  variant?: 'default' | 'scientific' | 'separators'
  /**
   * Determines the total number of decimals
   */
  decimals?: number
  /**
   * Validation function
   */
  validate?: (value: string) => boolean
}

/**
 * A component to display and format the numbers.
 * The parsing and validation is done on the text value provided by the Value context.
 */
const Numeral = function Numeral(props: NumberValueProps & SxProps) {
  const {variant, decimals, sx} = props
  const {value} = useValue()
  const {onChange} = useField()
  const {convert} = useUnit() as UnitContextValue
  const [error] = useState('')

  const formattedValue = useMemo(() => {
    const number = Number(value)
    if (isNaN(number)) {
      return 'Invalid number'
    }
    return formatNumber(
      convert(number),
      DType.Float,
      variant || 'default',
      decimals || 3,
    )
  }, [value, decimals, variant, convert])

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(parseFloat(event.target.value))
      }
    },
    [onChange],
  )

  return (
    <EditableContainer
      input={
        <Input
          value={value}
          autoFocus
          onChange={handleChange}
          inputProps={{style: {padding: 0}}}
          error={!!error}
          fullWidth
        />
      }
      error={!!error}
    >
      <Ellipsis monospace sx={sx}>
        {formattedValue}
      </Ellipsis>
    </EditableContainer>
  )
}

export default Numeral
