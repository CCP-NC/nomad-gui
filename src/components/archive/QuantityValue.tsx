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
  label,
  ...valueProps
}: QuantityProps) {
  const component = createDynamicComponentSpec(quantityDef)
  const labelEvaluated = label ?? getPropertyLabel(quantityDef.name)
  return (
    <DynamicValue
      component={component}
      label={labelEvaluated}
      placeholder='no value'
      fullWidth
      {...valueProps}
    />
  )
}
