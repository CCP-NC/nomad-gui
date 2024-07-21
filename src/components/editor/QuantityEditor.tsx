import {Skeleton} from '@mui/material'

import {LayoutItem} from '../layout/Layout'
import ContainerProps, {
  DynamicContainerProps,
} from '../values/containers/ContainerProps'
import DynamicValue, {DynamicComponentSpec} from '../values/utils/DynamicValue'
import {AbstractProperty, getLabel} from './PropertyEditor'
import {useProperty} from './useSection'

export type Quantity = AbstractProperty & {
  type: 'quantity'
  component?: DynamicComponentSpec
} & Pick<
    DynamicContainerProps,
    | 'label'
    | 'helperText'
    | 'placeholder'
    | 'editable'
    | 'displayUnit'
    | 'displayUnitLocked'
  >

/**
 * Renders a field with respect to the given quantity layout item.
 * It provides the value and handles the on change events in the
 * context of an SectionEditor.
 */
export default function QuantityEditor({layout}: {layout: LayoutItem}) {
  const quantity = layout as Quantity
  const {
    type,
    property,
    label,
    placeholder,
    component = 'Text',
    ...containerProps
  } = quantity
  const {value, loading, onChange} = useProperty<unknown>(property)

  const props = {
    label: label || getLabel(quantity),
    placeholder: placeholder || 'no value',
    fullWidth: true,
    ...containerProps,
    value,
    onChange,
  } satisfies ContainerProps

  const valueElement = <DynamicValue component={component} {...props} />

  if (loading) {
    return (
      <Skeleton component='div' width={'100%'}>
        {valueElement}
      </Skeleton>
    )
  }
  return valueElement
}
