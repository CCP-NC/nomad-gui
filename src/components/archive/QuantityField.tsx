import {Quantity} from '../../utils/metainfo'
import {JSONValue} from '../../utils/types'
import Value from '../values/containers/Value'
import Text from '../values/primitives/Text'

type QuantityProps = {
  value: JSONValue | undefined
  onChange?: (value: JSONValue) => void
  quantityDef: Quantity
  editable?: boolean
  label?: string
}

export default function QuantityField(props: QuantityProps) {
  const {value} = props

  const stringValue = value?.toString()

  return (
    <Value
      fullWidth
      label={props.label || props.quantityDef.name}
      placeholder='no value'
      value={stringValue}
    >
      <Text />
    </Value>
  )
}
