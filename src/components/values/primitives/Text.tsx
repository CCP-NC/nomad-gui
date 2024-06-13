import {Input, InputProps} from '@mui/material'
import {useCallback} from 'react'

import {SxProps} from '../../../utils/types'
import DisplayString, {DisplayStringProps} from '../utils/DisplayString'
import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'

export type TextProps = PrimitiveProps<string | undefined> & {
  /**
   * An optional display value that is displayed instead
   * of the actual value. This might be useful to display simplified
   * values, while still passing the real values to actions like
   * `CopyToClipboard`.
   */
  displayValue?: string
  /**
   * Optional props to pass to the DisplayString component when not editable.
   */
  displayStringProps?: Partial<DisplayStringProps>
  /**
   * Optional props to pass to the TextField component when editable.
   */
  inputProps?: Partial<InputProps>
} & SxProps

export type DynamicTextProps = Pick<
  TextProps,
  | keyof DynamicPrimitiveProps<string>
  | 'displayValue'
  | 'displayStringProps'
  | 'inputProps'
>

/**
 * A primitive to display and edit simple string values. Displays unwrapped
 * strings and allows editing in an input field.
 */
export default function Text({
  displayValue,
  displayStringProps,
  inputProps,
  sx,
  ...props
}: TextProps) {
  const {
    editable,
    error,
    onChange,
    placeholder,
    value,
    fullWidth,
    onBlur,
    onFocus,
  } = useProps<PrimitiveProps<string | undefined>>(props)
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(event.target.value || undefined)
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
        {...inputProps}
      />
    )
  } else {
    return (
      <DisplayString
        placeholder={placeholder}
        tooltip={displayValue && value}
        {...displayStringProps}
        sx={{
          padding: '4px 0 4px',
          flexGrow: fullWidth ? 1 : 0,
          ...(error && {color: 'error.main'}),
          ...sx,
        }}
      >
        {displayValue || value || ''}
      </DisplayString>
    )
  }
}
