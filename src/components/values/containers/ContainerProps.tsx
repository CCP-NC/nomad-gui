import React from 'react'

import PrimitiveProps, {
  DynamicPrimitiveProps,
} from '../primitives/PrimitiveProps'

export type ControlProps = {
  /**
   * Optional helper text to display below the value(s).
   */
  helperText?: string
  /**
   * Optional label to display above the value(s).
   */
  label?: string
  /**
   * Optional adornments shown right to the label
   */
  labelAdornments?: React.ReactNode
  /**
   * Whether the value is focused.
   */
  focused?: boolean

  error?: boolean
  fullWidth?: boolean
}

type ContainerProps<Value = unknown> = PrimitiveProps<Value> &
  ControlProps & {
    /**
     * Function that renders a single value(s) in the container.
     */
    renderValue?: () => React.ReactNode
  }

export type DynamicContainerProps = Pick<
  ContainerProps,
  'helperText' | 'label' | keyof DynamicPrimitiveProps
>

export type NonEditableContainerProps<Value = unknown> = Omit<
  ContainerProps<Value>,
  'onBlur' | 'onFocus' | 'onError' | 'onChange'
> & {
  editable?: false
}

export default ContainerProps
