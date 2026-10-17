import {FilledInput, InputBase, InputProps, styled} from '@mui/material'
import {isNil} from 'lodash-es'
import React, {FocusEvent, useCallback, useEffect} from 'react'

import useDebounce from '../../../hooks/useDebounce'
import useLatest from '../../../hooks/useLatest'
import useLocalState from '../../../hooks/useLocalState'
import {SxProps} from '../../../utils/types'
import {sharedThemeOptions} from '../../theme/themeOptions'
import {ValueFormControl} from '../containers/ContainerControl'
import {ControlProps} from '../containers/ContainerProps'
import DisplayString, {DisplayStringProps} from '../utils/DisplayString'
import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'

export type TextProps = PrimitiveProps<string | undefined> & {
  /**
   * An optional display value that is displayed instead
   * of the actual value. This might be useful to display simplified
   * values, while still copying the real value when `copyable` or passing it
   * to actions like `CopyToClipboardAction`.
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
  /**
   * Text is only calling `onChange` when the user submits the input via blur
   * or pressing enter. This callback is called on every input change.
   */
  onInputChange?: (value: string) => void
  /**
   * Text is only calling `onChange` when the user submits the input via blur
   * or pressing enter. This callback is called when the user submits the input.
   */
  onSubmit?: (value: string) => void
  /**
   * Also submit directly on typing after the given debounce (in ms).
   * Default is 500. Set to -1 for no submit directly after typing.
   */
  submitOnTypingDelay?: number

  variant?: 'h1' | 'h2' | 'h3' | 'standard'
} & SxProps

const variants = {
  standard: FilledInput,
  h1: styled(FilledInput)(({theme}) => ({
    color: theme.palette.primary.main,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ...(sharedThemeOptions as any).typography.h1,
    lineHeight: '1em',
  })),
  h2: styled(FilledInput)(({theme}) => ({
    color: theme.palette.primary.main,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ...(sharedThemeOptions as any).typography.h2,
    lineHeight: '1em',
  })),
  h3: styled(FilledInput)(({theme}) => ({
    color: theme.palette.primary.main,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ...(sharedThemeOptions as any).typography.h3,
    lineHeight: '1em',
  })),
}

export type DynamicTextProps = DynamicPrimitiveProps &
  Pick<TextProps, 'displayValue'>

/**
 * A primitive to display and edit simple string values. Displays unwrapped
 * strings and allows editing in an input field.
 */
export default function Text({
  variant = 'standard',
  displayValue,
  displayStringProps,
  inputRef,
  inputProps,
  submitOnTypingDelay = 500,
  table,
  ...props
}: TextProps) {
  const {
    edit,
    editable,
    error,
    onChange,
    placeholder,
    value,
    fullWidth,
    onBlur,
    onFocus,
    onInputChange,
    onSubmit,
    onError,
    label,
    labelActions,
    actions,
    actionsPlacement,
    copyable,
    inputId,
    validate,
    componentProps,
    sx,
  } = useProps<TextProps & ControlProps>(props)
  const showEdit = edit === undefined ? editable : edit
  const latestValue = useLatest(value)
  const [inputValue, setInputValue, inputValueRef] = useLocalState(value, {
    onChange: onInputChange,
  })

  const handleValidation = useCallback(
    (value: string | undefined) => {
      if (validate) {
        const validationResult = validate(value)
        if (validationResult.error) {
          onError?.(validationResult.error)
        } else {
          onError?.(undefined)
        }
      }
    },
    [validate, onError],
  )

  useEffect(() => {
    handleValidation(inputValueRef.current)
  }, [inputValueRef, handleValidation])

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value
      setInputValue(newValue)
      handleValidation(newValue)
    },
    [setInputValue, handleValidation],
  )

  const handleSubmit = useCallback(() => {
    const value = inputValueRef.current
    // We only submit if the value actually changed
    // console.log(inputValueRef.current, latestValue.current)
    if (inputValueRef.current !== latestValue.current) {
      onChange?.(value === '' ? undefined : value)
    }
    onSubmit?.(value || '')
  }, [inputValueRef, latestValue, onChange, onSubmit])

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLInputElement>) => {
      handleSubmit()
      onBlur?.(event)
    },
    [onBlur, handleSubmit],
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        handleSubmit()
      }
    },
    [handleSubmit],
  )

  useDebounce(
    () => {
      if (submitOnTypingDelay >= 0 && inputValue !== latestValue.current) {
        handleSubmit()
      }
    },
    submitOnTypingDelay < 0 ? 2 ** 31 - 1 : submitOnTypingDelay,
    [inputValue, latestValue, handleSubmit],
  )

  const InputComponent = table ? InputBase : variants[variant]

  // Links already navigate on click, they need to use a copy action instead.
  const isLink =
    !!displayStringProps?.href ||
    !!displayStringProps?.to ||
    !!displayStringProps?.component
  const copyValue =
    copyable && !isLink && !isNil(value) && value !== ''
      ? String(value)
      : undefined

  const primitiveElement = showEdit ? (
    <InputComponent
      value={inputValue || ''}
      onChange={handleInputChange}
      placeholder={placeholder}
      onKeyDown={handleKeyDown}
      fullWidth={fullWidth}
      sx={{
        minWidth: 229,
        ...sx,
      }}
      size='small'
      endAdornment={actions}
      inputRef={inputRef}
      id={inputId}
      error={!!error}
      {...inputProps}
      {...componentProps}
    />
  ) : (
    <DisplayString
      variant={variant === 'standard' ? 'body1' : (variant as 'h1' | 'h2')}
      placeholder={placeholder}
      tooltip={displayValue && value}
      {...displayStringProps}
      sx={{
        marginTop: label ? (variant === 'standard' ? 2 : 1.5) : 0,
        padding: '2px 0 2px',
        fontStyle: displayValue || value ? undefined : 'italic',
        ...sx,
      }}
      color={error ? 'error' : 'text.primary'}
      endAdornment={actions}
      endAdornmentPlacement={actionsPlacement === 'inline' ? 'inline' : 'edge'}
      copyValue={copyValue}
      aria-labelledby={inputId && `${inputId}-label`}
      {...componentProps}
    >
      {displayValue || value || ''}
    </DisplayString>
  )

  return (
    <ValueFormControl
      variant={showEdit ? 'filled' : 'standard'}
      fullWidth={fullWidth}
      hiddenLabel={label === undefined}
      error={error}
      onBlur={handleBlur}
      onFocus={onFocus}
      size='small'
      margin='none'
      label={label}
      labelActions={labelActions}
    >
      {primitiveElement}
    </ValueFormControl>
  )
}
