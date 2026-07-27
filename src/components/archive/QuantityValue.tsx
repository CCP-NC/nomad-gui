import {Quantity} from '../../utils/metainfo'
import {JSONValue, SxProps} from '../../utils/types'
import {getPropertyLabel} from '../editor/PropertyEditor'
import DynamicValue from '../values/utils/DynamicValue'
import {createDynamicComponentSpec} from '../values/utils/dynamicComponents'

type QuantityProps = {
  value: JSONValue | undefined
  onChange?: (value: JSONValue) => void
  definition: Quantity
  editable?: boolean
  label?: string
  technicalView?: boolean
  placeholder?: string
  direction?: 'vertical' | 'horizontal'
} & SxProps

/**
 * Used to display a quantity from the archive. Handles the logic behind creating the
 * correct component and validation logic based on the data type, units, and annotations.
 * Does not handle the value loading or changing logic, that is expected to be handled
 * externally.
 */
export default function QuantityValue({
  definition,
  onChange,
  ...valueProps
}: QuantityProps) {
  const {
    component,
    validate,
    props: componentProps,
  } = createDynamicComponentSpec(definition)

  const props = {...valueProps, componentProps: componentProps}

  return (
    <DynamicValue
      component={component}
      placeholder={valueProps.placeholder || 'no value'}
      fullWidth
      onChange={onChange as ((value: unknown) => void) | undefined}
      validate={validate}
      {...props}
      label={
        valueProps.label == undefined
          ? getPropertyLabel(
              definition.name,
              definition,
              valueProps.technicalView,
            )
          : valueProps.label
      }
    />
  )
}
