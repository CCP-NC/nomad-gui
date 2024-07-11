import {Quantity} from '../../utils/metainfo'
import {JSONValue} from '../../utils/types'
import createValue from '../values/utils/createValue'
import {createValueSpec} from './utils'

type QuantityProps = {
  value: JSONValue | undefined
  onChange?: (value: JSONValue) => void
  quantityDef: Quantity
  editable?: boolean
  label?: string
}

export default function QuantityValue(props: QuantityProps) {
  const {value} = props

  const valueSpec = {
    ...createValueSpec(props.quantityDef),
    value,
  }

  return createValue(valueSpec)
}
