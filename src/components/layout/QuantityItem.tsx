import {Skeleton} from '@mui/material'

import Field, {FieldProps} from '../values/Field/Field'
import {ValueType} from '../values/utils'
import {AbstractItem, LayoutItem} from './Item'
import {useLayoutData} from './useLayoutData'

export type AbstractQuantity = AbstractItem & {
  quantity: string
  props?: FieldProps
}

export type Quantity = AbstractQuantity & {
  type: 'quantity'
}

export default function QuantityItem({element}: {element: LayoutItem}) {
  const {value, loading} = useLayoutData<ValueType>()
  const quantity = element as Quantity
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
