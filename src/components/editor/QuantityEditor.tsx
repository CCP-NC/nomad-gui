import {Skeleton} from '@mui/material'

import {AbstractItem, LayoutItem} from '../layout/Item'
import Field, {FieldProps} from '../values/Field/Field'
import {ValueType} from '../values/utils'
import {useProperty} from './useSection'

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
  const quantity = layout as Quantity
  const {value, loading, onChange} = useProperty<ValueType>(quantity.quantity)
  const fieldElement = (
    <Field
      fullWidth
      label={quantity.quantity}
      {...quantity.props}
      value={value || ''} // TODO Field have no way to handle undefined, default values, etc.
      onChange={(value) => onChange(value)}
    />
  )
  if (loading) {
    return <Skeleton width={'100%'}>{fieldElement}</Skeleton>
  }
  return fieldElement
}
