import {
  DatePicker,
  DateTimePicker,
  DateTimeValidationError,
} from '@mui/x-date-pickers'
import dayjs from 'dayjs'
import 'dayjs/locale/en'
import {useCallback} from 'react'

import useLocalState from '../../../hooks/useLocalState'
import ContainerProps from '../containers/ContainerProps'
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
} & Omit<TextProps, 'variant'>

export type DynamicDatetimeProps = Pick<DatetimeProps, keyof TextProps>

/**
 * A primitive to display and edit for dates, times, and date times.
 *
 * You can only use this primitive within a LocalizationProvider.
 */
export default function Datetime({variant = 'date', ...props}: DatetimeProps) {
  const {
    editable,
    value,
    error,
    onChange,
    fullWidth,
    onError,
    placeholder,
    onFocus,
    onBlur,
  } = useProps(props)
  const {label} = useProps<ContainerProps>()
  const toPickerValue = useCallback(
    (value: string | undefined) =>
      value === undefined ? undefined : dayjs(value),
    [],
  )
  const [pickerValue, setPickerValue] = useLocalState(value, {
    transform: toPickerValue,
  })

  const handleError = (error: DateTimeValidationError | null) => {
    onError?.(error === null ? undefined : 'Invalid value')
  }

  const handleChange = (date: dayjs.Dayjs | null) => {
    setPickerValue(date || undefined)
    try {
      onChange?.(date?.toDate()?.toISOString())
    } catch {
      // pass
    }
  }

  const Component = components[variant]

  if (editable) {
    return (
      <Component
        value={pickerValue || null}
        onError={handleError}
        onChange={handleChange}
        slotProps={{
          textField: {
            label: label,
            hiddenLabel: !label,
            fullWidth: fullWidth,
            variant: 'filled',
            size: 'small',
            error: error,
            onBlur,
            onFocus,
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
