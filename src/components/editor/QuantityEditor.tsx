import {Skeleton} from '@mui/material'

import {AbstractItem, LayoutItem} from '../layout/Item'
import Field, {FieldProps} from '../values/Field/Field'
import {ValueType} from '../values/utils'
import useSection from './useSection'

export type AbstractQuantity = AbstractItem & {
  quantity: string
  props?: FieldProps
}

export type Quantity = AbstractQuantity & {
  type: 'quantity'
}

/**
 * Renders a field with respect to the given quantity layout item.
 * It provides the value and handles the on change events in the
 * context of an SectionEditor.
 */
export default function QuantityEditor({layout}: {layout: LayoutItem}) {
  const {value, loading} = useSection<ValueType>()
  const quantity = layout as Quantity
  const fieldElement = (
    <Field
      fullWidth
      label={quantity.quantity}
      {...quantity.props}
      value={value(quantity.quantity)}
    />
  )
  if (loading) {
    return <Skeleton width={'100%'}>{fieldElement}</Skeleton>
  }
  return fieldElement
}
