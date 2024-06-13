import Value, {ValueProps} from '../values/containers/Value'
import Text from '../values/primitives/Text'
import {AbstractItem, LayoutItem} from './Layout'

export type Value<Value = unknown> = AbstractItem & {
  type: 'value'
  value: Value
} & Pick<Partial<ValueProps<Value>>, 'label' | 'error' | 'helperText'>

export default function ValueItem({layout}: {layout: LayoutItem}) {
  const {value, type, ...valueProps} = layout as Value
  return (
    <Value fullWidth {...valueProps} value={value}>
      <Text />
    </Value>
  )
}
