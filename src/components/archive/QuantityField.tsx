import {Quantity} from '../../utils/metainfo'
import {JSONValue} from '../../utils/types'
import Field from '../values/Field/Field'
import Text from '../values/Formats/Text/Text'
import Value from '../values/Value/Value'
import {ValueType} from '../values/utils'

type QuantityProps = {
  value: JSONValue | undefined
  onChange?: (value: JSONValue) => void
  quantityDef: Quantity
  editable?: boolean
  label?: string
}

export default function QuantityField(props: QuantityProps) {
  const {value} = props

  const stringValue = value?.toString() || 'no value'

  return (
    <Field
      fullWidth
      label={props.label || props.quantityDef.name}
      value={stringValue as ValueType}
    >
      <Value>
        <Text />
      </Value>
    </Field>
  )
}
