import TimeAgo, {FormatStyleName} from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'
import React, {useMemo} from 'react'

import {SxProps} from '../../../utils/types'
import Ellipsis from '../Ellipsis/Ellipsis'
import {useValueContext} from '../Value/Value'

TimeAgo.addDefaultLocale(en)

export type TimeStamp = string

interface DateTimeValueProps {
  /**
   * Determines the format of displaying the TimeStamp
   */
  variant: 'date' | 'time' | 'datetime' | 'relative'
  /**
   * The format style of the relative variant.
   * See https://www.npmjs.com/package/javascript-time-ago for the supported names
   */
  relativeStyle?: FormatStyleName
}

/**
 * A component to display and format Date and Time.
 * The parsing and validation is done on the text value provided by the Value context.
 */
const DateTimeValue = function DateTimeValue(
  props: DateTimeValueProps & SxProps,
) {
  const {variant, relativeStyle, sx} = props
  const {value} = useValueContext()

  const formattedValue = useMemo(() => {
    const dateTime = new Date(value as TimeStamp)
    const timeStamp = dateTime.getTime()
    if (isNaN(timeStamp)) {
      return 'Invalid timestamp'
    }
    if (variant == 'date') {
      return dateTime.toLocaleDateString()
    } else if (variant == 'datetime') {
      return dateTime.toLocaleString()
    } else if (variant == 'time') {
      return dateTime.toLocaleTimeString()
    } else if (variant == 'relative') {
      const relativeTime = new TimeAgo('en-US')
      return relativeTime.format(timeStamp, relativeStyle)
    }
  }, [value, variant, relativeStyle])

  return <Ellipsis sx={sx}>{formattedValue}</Ellipsis>
}

export default DateTimeValue
