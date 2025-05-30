import {Quantity} from '../../utils/metainfo'
import {JSONValue, SxProps} from '../../utils/types'
import {getPropertyLabel} from '../editor/PropertyEditor'
import DynamicValue from '../values/utils/DynamicValue'
import {createDynamicComponentSpec} from '../values/utils/dynamicComponents'

type QuantityProps = {
  value: JSONValue | undefined
  onChange?: (value: JSONValue) => void
  quantityDef: Quantity
  editable?: boolean
  label?: string
} & SxProps

export default function QuantityValue({
  quantityDef,
  onChange,
  ...valueProps
}: QuantityProps) {
  const {component, validate} = createDynamicComponentSpec(quantityDef)

  return (
    <DynamicValue
      component={component}
      label={getPropertyLabel(quantityDef.name)}
      placeholder='no value'
      fullWidth
      onChange={onChange as ((value: unknown) => void) | undefined}
      validate={validate}
      {...valueProps}
    />
  )
}
