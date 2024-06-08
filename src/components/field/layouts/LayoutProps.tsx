import FormatProps from '../formats/FormatProps'

type LayoutProps<Value = unknown> = FormatProps<Value> & {
  /**
   * Optional helper text to display below the value(s).
   */
  helperText?: string
  /**
   * Optional label to display above the value(s).
   */
  label?: string
  /**
   * Whether the value is focused and the label should
   * be highlighted.
   */
  focused?: boolean
}

export default LayoutProps
