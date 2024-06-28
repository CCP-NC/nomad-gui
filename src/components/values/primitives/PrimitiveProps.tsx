type PrimitiveProps<Value> = {
  /**
   * The value to display. Editable values need to be controlled.
   */
  value?: Value
  /**
   * The change callback to control the value.
   */
  onChange?: (value: Value) => void
  /**
   * Show the primitive in error state. For primitives errors have to be
   * controlled, for containers they can be controlled.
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
  /**
   * The unit that the value comes in.
   */
  unit?: string
  /**
   * The unit used to display the value in. This is independent
   * of the unit that might be attached to the value. This value unit
   * will never be changed.
   * For primitives this has to be controlled, for containers this can be controlled.
   */
  displayUnit?: string
  /**
   * To hide the unit, only use unit and displayUnit to show the right
   * value.
   */
  hiddenUnit?: boolean
  /**
   * The change callback to control the display unit.
   */
  onDisplayUnitChange?: (unit: string) => void
  /**
   * Whether the display unit is locked and changes to the unit will
   * change the value or whether the unit is unlocked and changes
   * to the unit, will not effect the value.
   */
  displayUnitLocked?: boolean
  /**
   * The change callback to control the display unit lock state.
   * For primitives this has to be controlled, for containers this can be controlled.
   */
  onDisplayUnitLockedChange?: (locked: boolean) => void
}

export type DynamicPrimitiveProps<Value = unknown> = Pick<
  PrimitiveProps<Value>,
  | 'value'
  | 'error'
  | 'editable'
  | 'placeholder'
  | 'fullWidth'
  | 'unit'
  | 'displayUnit'
  | 'displayUnitLocked'
>

export type NonEditablePrimitiveProps<Value = unknown> = Omit<
  PrimitiveProps<Value>,
  'onBlur' | 'onFocus' | 'onError' | 'onChange'
> & {
  editable?: false
}

export default PrimitiveProps
