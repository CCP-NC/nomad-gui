import React, {FocusEventHandler} from 'react'

import {ActionKey, Actions} from '../utils/dynamicComponents'

type PrimitiveProps<Value = unknown> = {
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
   * input or displayed as a read-only value by default.
   */
  editable?: boolean
  /**
   * The current edit state. If `editable` the default is true. For
   * Non `editable` values this can never be true.
   * For primitives this has to be controlled, for containers this can be controlled.
   */
  edit?: boolean
  /**
   * The change callback to control the edit state.
   */
  onEditChange?: (edit: boolean) => void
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
  onBlur?: FocusEventHandler<HTMLInputElement>
  /**
   * A callback that is called when the editable value gains focus.
   */
  onFocus?: FocusEventHandler<HTMLInputElement>
  /**
   * Optional ref object that is passed to the underlying input element.
   */
  inputRef?: React.Ref<HTMLInputElement>
  /**
   * Whether the displayed value copies itself to the clipboard when clicked
   * (or long pressed on touch devices). Only applies to read-only display.
   * Primitives that display links show a copy action on hover instead.
   */
  copyable?: boolean
  /**
   * Optional actions like <CopyToClipboardAction />.
   */
  actions?: React.ReactNode | React.ReactNode[]
  /**
   * Determines where actions are placed in read-only display mode.
   * `edge` places actions at the far right edge when the component is full width.
   * `inline` keeps actions directly next to the displayed value.
   */
  actionsPlacement?: 'edge' | 'inline'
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
   * to the unit, will not affect the value.
   */
  displayUnitLocked?: boolean
  /**
   * The change callback to control the display unit lock state.
   * For primitives this has to be controlled, for containers this can be controlled.
   */
  onDisplayUnitLockedChange?: (locked: boolean) => void
  /**
   * This is only set by the RichTableEditor. The component will render as a
   * variant that is suitable in a table cell.
   */
  table?: boolean
  /**
   * A validation function that checks the provided value and returns an object
   * containing at least one of:
   * - `error`: A string describing the validation error, if any.
   * - `value`: The valid value after processing, if applicable.
   *
   * At least one of `error` or `value` must be present in the returned object.
   */
  validate?: (
    value: Value,
  ) =>
    | {error: string; value?: Value; values?: string[]}
    | {error?: string; value: Value; values?: string[]}
  /**
   * final component props defined in annotation
   */
  componentProps?: object
}

export type DynamicPrimitiveProps = Pick<
  PrimitiveProps<never>,
  | 'validate'
  | 'error'
  | 'edit'
  | 'editable'
  | 'placeholder'
  | 'fullWidth'
  | 'actionsPlacement'
  | 'componentProps'
  | 'copyable'
> & {actions?: Actions | ActionKey | ActionKey[]}

export type NonEditablePrimitiveProps<Value = unknown> = Omit<
  PrimitiveProps<Value>,
  'onBlur' | 'onFocus' | 'onError' | 'onChange'
> & {
  editable?: false
}

export default PrimitiveProps
