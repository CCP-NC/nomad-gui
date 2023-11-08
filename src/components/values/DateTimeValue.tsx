import {Typography} from '@mui/material'
import React, {useMemo} from 'react'

import {SxProps} from '../../utils/types'
import {useValueControlContext} from './ValueControl'

export type TimeStamp = string

interface DateTimeValueProps {
  /**
   * Determines the format of displaying the TimeStamp
   */
  variant: 'date' | 'time' | 'datetime'
}

/**
 * A component to display and format Date and Time.
 * The parsing and validation is done on the text value provided by the ValueControl context.
 */
const DateTimeValue: React.FC<DateTimeValueProps & SxProps> = ({
  variant,
  sx,
}) => {
  const {value} = useValueControlContext()

  const formattedValue = useMemo(() => {
    const dateTime = new Date(value as TimeStamp)
    const timeStamp = dateTime.getTime()
    if (isNaN(timeStamp)) {
      return 'Invalid date'
    }
    if (variant == 'date') {
      return dateTime.toLocaleDateString()
    } else if (variant == 'datetime') {
      return dateTime.toLocaleString()
    } else if (variant == 'time') {
      return dateTime.toLocaleTimeString()
    }
  }, [value, variant])

  return (
    <Typography noWrap display={'flex'} alignItems={'center'} sx={sx}>
      {formattedValue}
    </Typography>
  )
}

export default DateTimeValue
