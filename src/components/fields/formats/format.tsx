import {PropsWithChildren} from 'react'

import {SxProps} from '../../../utils/types'
import {ValueType} from '../utils/utils'

export type FormatProps = PropsWithChildren<{
  /**
   * The raw value of the component
   */
  value?: ValueType
  /**
   * Callback function when the value changes
   */
  onChange?: (value: ValueType) => void
  /**
   * Whether the component is editable
   */
  editable?: boolean
  /**
   * The format content will fill all available horizontal space
   */
  fullWidth?: boolean
  /**
   * Placeholder text when the value is empty
   */
  placeholder?: string
  /**
   * Helper text displayed below the component
   */
  helperText?: string
  /**
   * Indicates if there is an error
   */
  error?: boolean
}> &
  SxProps
