import {Skeleton} from '@mui/material'

import {LayoutItem} from '../layout/Layout'
import {DynamicContainerProps} from '../values/containers/ContainerProps'
import createValue, {CreateValueArgs} from '../values/utils/createValue'
import {AbstractProperty, getLabel} from './PropertyEditor'
import {useProperty} from './useSection'

export type Quantity = AbstractProperty & {
  type: 'quantity'
} & Omit<CreateValueArgs, 'props'> &
  DynamicContainerProps

/**
 * Renders a field with respect to the given quantity layout item.
 * It provides the value and handles the on change events in the
 * context of an SectionEditor.
 */
export default function QuantityEditor({layout}: {layout: LayoutItem}) {
  const quantity = layout as Quantity
  const {type, property, label, component, ...containerProps} = quantity
  const {value, loading, onChange} = useProperty<unknown>(property)
  const props = {
    label: label || getLabel(quantity),
    placeholder: 'no value',
    fullWidth: true,
    ...containerProps,
    value,
    onChange,
  }
  const valueElement = createValue({component, ...props})

  if (loading) {
    return (
      <Skeleton component='div' width={'100%'}>
        {valueElement}
      </Skeleton>
    )
  }
  return valueElement
}
