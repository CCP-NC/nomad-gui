import {Input} from '@mui/material'
import {useCallback} from 'react'

import {SxProps} from '../../../utils/types'
import DisplayString, {DisplayStringProps} from '../utils/DisplayString'
import useProps from '../utils/useProps'
import FormatProps from './FormatProps'

export type TextProps = FormatProps<string | undefined> & {
  /**
   * Optional props to pass to the DisplayString component when not editable.
   */
  displayStringProps?: Partial<DisplayStringProps>
} & SxProps

/**
 * A format for simple string values. Shows unwrapped string and allows editing
 * in an input field.
 */
export default function Text({displayStringProps, sx, ...props}: TextProps) {
  const {
    editable,
    error,
    onChange,
    placeholder,
    value,
    fullWidth,
    onBlur,
    onFocus,
  } = useProps<FormatProps<string>>(props)
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(event.target.value)
      }
    },
    [onChange],
  )
  if (editable) {
    return (
      <Input
        value={value || ''}
        onChange={handleChange}
        placeholder={placeholder}
        fullWidth={fullWidth}
        error={error}
        onBlur={onBlur}
        onFocus={onFocus}
        sx={sx}
      />
    )
  } else {
    return (
      <DisplayString
        placeholder={placeholder}
        {...displayStringProps}
        sx={{
          padding: '4px 0 4px',
          flexGrow: fullWidth ? 1 : 0,
          ...(error && {color: 'error.main'}),
          ...sx,
        }}
      >
        {value || ''}
      </DisplayString>
    )
  }
}
