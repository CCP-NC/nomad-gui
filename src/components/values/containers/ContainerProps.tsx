import React from 'react'

import PrimitiveProps, {
  DynamicPrimitiveProps,
} from '../primitives/PrimitiveProps'

type ContainerProps<
  Value = unknown,
  ItemValue = unknown,
> = PrimitiveProps<Value> & {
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
  adornments?: React.ReactNode
  /**
   * Whether the value is focused and the label should
   * be highlighted.
   */
  focused?: boolean
  /**
   * Function that renders a value e.g.
   * with primitive components. Depending on the specific
   * layout, this might be optional and you can also
   * provide respective children.
   */
  renderValue?: (props: PrimitiveProps<ItemValue>) => React.ReactNode
}

export type DynamicContainerProps = Pick<
  ContainerProps,
  'helperText' | 'label' | 'focused' | keyof DynamicPrimitiveProps
>

export type NonEditableContainerProps<
  Value = unknown,
  ItemValue = unknown,
> = Omit<
  ContainerProps<Value, ItemValue>,
  'onBlur' | 'onFocus' | 'onChange' | 'onError'
> & {
  editable?: false
}

export default ContainerProps
