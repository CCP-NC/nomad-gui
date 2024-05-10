import {Input} from '@mui/material'
import TimeAgo, {FormatStyleName} from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'
import React, {ChangeEvent, useCallback, useMemo, useState} from 'react'

import {SxProps} from '../../../../utils/types'
import Ellipsis from '../../Ellipsis/Ellipsis'
import useField from '../../Field/useField'
import useValue from '../../Value/useValue'
import EditableContainer from '../Text/EditableContainer'

TimeAgo.addDefaultLocale(en)

export type TimeStamp = string

type DateTimeValueProps = {
  /**
   * Determines the format of displaying the TimeStamp
   */
  variant?: 'date' | 'time' | 'datetime' | 'relative'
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
const DateTime = function DateTime(props: DateTimeValueProps & SxProps) {
  const {variant = 'datetime', relativeStyle, sx} = props
  const {onChange} = useField()
  const {value} = useValue()
  const [error] = useState('')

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

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(event.target.value)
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
      <Ellipsis sx={sx}>{formattedValue}</Ellipsis>
    </EditableContainer>
  )
}

export default DateTime
