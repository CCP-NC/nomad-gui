import {DateTimePicker, LocalizationProvider} from '@mui/x-date-pickers'
import {AdapterDayjs} from '@mui/x-date-pickers/AdapterDayjs'
import {DatePicker} from '@mui/x-date-pickers/DatePicker'
import {TimePicker} from '@mui/x-date-pickers/TimePicker'
import dayjs from 'dayjs'
import TimeAgo, {FormatStyleName} from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import Control from '../../Control'
import DisplayString from '../../DisplayString'
import useProps from '../utils/useProps'
import {FormatProps} from './format'

TimeAgo.addDefaultLocale(en)

export type TimeStamp = string

type DateTimeProps = FormatProps & {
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

const DateTimeEditQuantity = function DateTimeEditQuantity(
  props: DateTimeProps,
) {
  const {value, variant, helperText, error, onChange, fullWidth, sx} =
    useProps<DateTimeProps>(props)
  const [dateValue, setDateValue] = useState(value || null)

  useEffect(() => {
    setDateValue((date) => (value ? (date === value ? date : value) : null))
  }, [value])

  const handleChange = useCallback(
    (newDate: dayjs.Dayjs | null) => {
      if (newDate === null) {
        if (onChange) {
          onChange('')
        }
        return
      }
      const date = newDate.toString()
      setDateValue(date)
      if (onChange) {
        if (date === null) {
          onChange('')
        } else {
          onChange(date)
        }
      }
    },
    [onChange, setDateValue],
  )

  if (variant === 'time') {
    return (
      <Control className={'Format-root'} error={error} helperText={helperText}>
        <TimePicker
          value={dayjs(dateValue as string)}
          slotProps={{
            textField: {
              variant: 'standard',
              fullWidth: fullWidth,
              sx: {
                width: '100%',
                '& .MuiInputAdornment-root': {marginRight: 0.5},
              },
              error: error,
            },
            openPickerButton: {size: 'small'},
          }}
          onChange={(newDate) => handleChange(newDate)}
          sx={sx}
        />
      </Control>
    )
  } else if (variant === 'date') {
    return (
      <Control className={'Format-root'} error={error} helperText={helperText}>
        <DatePicker
          value={dayjs(dateValue as string)}
          slotProps={{
            textField: {
              variant: 'standard',
              size: 'small',
              fullWidth: fullWidth,
              sx: {
                width: '100%',
                '& .MuiInputAdornment-root': {marginRight: 0.5},
              },
            },
            openPickerButton: {size: 'small'},
          }}
          onChange={(newDate) => handleChange(newDate)}
          sx={sx}
        />
      </Control>
    )
  } else if (variant === 'datetime') {
    return (
      <Control className={'Format-root'} error={error} helperText={helperText}>
        <DateTimePicker
          value={dayjs(dateValue as string)}
          slotProps={{
            textField: {
              variant: 'standard',
              size: 'small',
              fullWidth: fullWidth,
              sx: {
                width: '100%',
                '& .MuiInputAdornment-root': {marginRight: 0.5},
              },
            },
            openPickerButton: {size: 'small'},
          }}
          onChange={(newDate) => handleChange(newDate)}
          sx={sx}
        />
      </Control>
    )
  }
}

/**
 * A component to display and format Date and Time.
 * The parsing and validation is done on the text value provided by the Value context.
 */
const DateTime = React.memo(function DateTime(props: DateTimeProps) {
  const {
    variant = 'datetime',
    value,
    editable,
    relativeStyle,
    sx,
  } = useProps<DateTimeProps>(props)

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

  if (editable) {
    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DateTimeEditQuantity {...props} sx={sx} />
      </LocalizationProvider>
    )
  }

  return <DisplayString sx={sx}>{formattedValue}</DisplayString>
})

DateTime.displayName = 'DateTime'

export default DateTime
