import {FocusEvent, useCallback} from 'react'

import useDebounce from '../../../hooks/useDebounce'
import useLatest from '../../../hooks/useLatest'
import useLocalState from '../../../hooks/useLocalState'
import RichTextEditor from '../../richText/RichTextEditor'
import {ValueFormControl} from '../containers/ContainerControl'
import {ControlProps} from '../containers/ContainerProps'
import useProps from '../utils/useProps'
import PrimitiveProps, {DynamicPrimitiveProps} from './PrimitiveProps'

export type RichTextProps = PrimitiveProps<string | undefined> & {
  /**
   * Also submit directly on typing after the given debounce (in ms).
   * Default is 500. Set to -1 for no submit directly after typing.
   */
  submitOnTypingDelay?: number
}

export type DynamicRichTextProps = DynamicPrimitiveProps

/**
 * A primitive to display and edit text in a rich text editor.
 */
export default function RichText({
  submitOnTypingDelay = 500,
  ...props
}: RichTextProps) {
  const {
    edit,
    editable,
    error,
    onChange,
    placeholder,
    value,
    fullWidth,
    onBlur,
    label,
    labelActions,
    componentProps,
  } = useProps<RichTextProps & ControlProps>(props)
  const showEdit = edit === undefined ? editable : edit
  const latestValue = useLatest(value)
  const [inputValue, setInputValue, inputValueRef] = useLocalState(value)
  const handleInputChange = useCallback(
    (html?: string) => {
      setInputValue(html)
    },
    [setInputValue],
  )

  const handleSubmit = useCallback(() => {
    const value = inputValueRef.current
    // We only submit if the value actually changed
    if (inputValueRef.current !== latestValue.current) {
      onChange?.(value === '' ? undefined : value)
    }
  }, [inputValueRef, latestValue, onChange])

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLInputElement>) => {
      handleSubmit()
      onBlur?.(event)
    },
    [onBlur, handleSubmit],
  )

  useDebounce(
    () => {
      if (submitOnTypingDelay >= 0 && inputValue !== latestValue.current) {
        handleSubmit()
      }
    },
    submitOnTypingDelay <= 0 ? (2 ^ 31) - 1 : submitOnTypingDelay,
    [inputValue, latestValue, handleSubmit],
  )

  return (
    <ValueFormControl
      variant={showEdit ? 'filled' : 'standard'}
      fullWidth={fullWidth}
      hiddenLabel={label === undefined}
      error={error}
      onBlur={handleBlur}
      size='small'
      margin='none'
      label={label}
      labelActions={labelActions}
    >
      <RichTextEditor
        value={inputValue || ''}
        onChange={handleInputChange}
        placeholder={placeholder}
        editable={showEdit}
        error={error}
        sx={{
          minHeight: editable ? 225 : 'unset',
          width: fullWidth ? '100%' : 'unset',
          paddingTop: label ? 1.7 : 0,
        }}
        {...componentProps}
      />
    </ValueFormControl>
  )
}
