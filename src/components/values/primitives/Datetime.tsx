import {useFormControl} from '@mui/material'
import {
  DatePicker,
  DateTimePicker,
  DateTimeValidationError,
} from '@mui/x-date-pickers'
import dayjs, {Dayjs} from 'dayjs'
import 'dayjs/locale/en'
import {useEffect, useState} from 'react'

import useProps from '../utils/useProps'
import Text, {TextProps} from './Text'

const components = {
  date: DatePicker,
  time: DateTimePicker,
  datetime: DateTimePicker,
}

export type DatetimeVariant = keyof typeof components

const formats: {[key in DatetimeVariant]: string} = {
  date: 'L',
  time: 'hh:mm A',
  datetime: 'L hh:mm A',
}

export type DatetimeProps = {
  variant?: DatetimeVariant
} & TextProps

export type DynamicDatetimeProps = Pick<
  DatetimeProps,
  keyof TextProps | 'variant'
>

/**
 * A primitive to display and edit for dates, times, and date times.
 *
 * You can only use this primitive within a LocalizationProvider.
 */
export default function Datetime({variant = 'date', ...props}: DatetimeProps) {
  const {editable, value, error, onChange, fullWidth, onError, placeholder} =
    useProps(props)
  // We use an internal state with the currently edited value, because
  // dayjs supports some states that cannot be represented in the string
  // value.
  const [editedValue, setEditedValue] = useState<Dayjs | undefined>()
  useEffect(() => {
    setEditedValue(value === undefined ? undefined : dayjs(value))
  }, [value])

  const handleError = (error: DateTimeValidationError | null) => {
    onError?.(error === null ? undefined : 'Invalid value')
  }

  const handleChange = (date: dayjs.Dayjs | null) => {
    setEditedValue(date || undefined)
    try {
      onChange?.(date?.toDate()?.toISOString())
    } catch {
      // pass
    }
  }

  // Cast to any because MUI is not exposing all functions including
  // onBlur and onFocus. This is a workaround to avoid TypeScript errors.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const formControlState = useFormControl() as any

  const Component = components[variant]

  if (editable) {
    return (
      <Component
        value={editedValue || null}
        onError={handleError}
        onChange={handleChange}
        slotProps={{
          textField: {
            fullWidth: fullWidth,
            variant: 'standard',
            error: error,
            onBlur: formControlState?.onBlur,
            onFocus: formControlState?.onFocus,
            ...(placeholder && {placeholder: placeholder}),
          },
          openPickerButton: {size: 'small'},
        }}
      />
    )
  } else {
    return <Text value={dayjs(value).locale('en').format(formats[variant])} />
  }
}
