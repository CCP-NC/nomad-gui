import React, {useMemo} from 'react'

import {SxProps} from '../../../utils/types'
import Ellipsis from '../Ellipsis/Ellipsis'
import {useValueContext} from '../Value/Value'
import {DType, formatNumber} from '../utils'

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
 * The parsing and validation is done on the text value provided by the Value context.
 */
const NumberValue = function NumberValue(props: NumberValueProps & SxProps) {
  const {variant, decimals, sx} = props
  const {value} = useValueContext()

  const formattedValue = useMemo(() => {
    const number = Number(value)
    if (isNaN(number)) {
      return 'Invalid number'
    }
    return formatNumber(
      number,
      DType.Float,
      variant || 'default',
      decimals || 3,
    )
  }, [value, decimals, variant])

  return (
    <Ellipsis monospace sx={sx}>
      {formattedValue}
    </Ellipsis>
  )
}

export default NumberValue
