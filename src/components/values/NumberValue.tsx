import {Typography} from '@mui/material'
import React, {useMemo} from 'react'

import {SxProps} from '../../utils/types'
import {useValueControlContext} from './ValueControl'
import {DType, formatNumber} from './utils'

interface NumberValueProps {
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
 * The parsing and validation is done on the text value provided by the ValueControl context.
 */
const NumberValue: React.FC<NumberValueProps & SxProps> = ({
  variant,
  decimals,
  sx,
}) => {
  const {value} = useValueControlContext()

  const formattedValue = useMemo(() => {
    const number = Number(value)
    if (isNaN(number)) {
      return 'Invalid number'
    }
    return formatNumber(number, DType.Float, variant, decimals)
  }, [value, variant, decimals])

  return (
    <Typography
      noWrap
      variant={'monospace'}
      display={'flex'}
      alignItems={'center'}
      sx={sx}
    >
      {formattedValue}
    </Typography>
  )
}

NumberValue.defaultProps = {
  variant: 'default',
  decimals: 3,
}

export default NumberValue
