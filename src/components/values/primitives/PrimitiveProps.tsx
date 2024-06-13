export type PrimitiveProps<Value> = {
  /**
   * The value to display. Editable values are controlled.
   */
  value?: Value
  /**
   * The change callback to control the value.
   */
  onChange?: (value: Value) => void
  /**
   * Show the primitive in error state. Errors are controlled.
   */
  error?: boolean
  /**
   * A callback to control the error state. The callback is called
   * with an error message when the primitives's internal validation of
   * user provided values fails. It is called with undefined when
   * the validation passes.
   */
  onError?: (helperText: string | undefined) => void
  /**
   * Whether the value is editable and shown as a primitive specific
   * input or displayed as a read-only value.
   */
  editable?: boolean
  /**
   * A placeholder that is shown when the value is empty.
   */
  placeholder?: string
  /**
   * Forces the primitive to fill all available horizontal space.
   */
  fullWidth?: boolean
  /**
   * A callback that is called when the editable value loses focus.
   */
  onBlur?: () => void
  /**
   * A callback that is called when the editable value gains focus.
   */
  onFocus?: () => void
}

export type DynamicPrimitiveProps<Value = unknown> = Pick<
  PrimitiveProps<Value>,
  'value' | 'error' | 'editable' | 'placeholder' | 'fullWidth'
>

export type NonEditablePrimitiveProps<Value = unknown> = Omit<
  PrimitiveProps<Value>,
  'onBlur' | 'onFocus' | 'onError' | 'onChange'
> & {
  editable?: false
}

export default PrimitiveProps
