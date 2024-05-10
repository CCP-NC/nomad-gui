import {FieldProps} from '../values/Field/Field'
import ValuesField from '../values/Field/Field'
import {ValueType} from '../values/utils'
import {AbstractItem, LayoutItem} from './Layout'

export type Field = AbstractItem & {
  type: 'field'
  value: ValueType
  props?: FieldProps
}

export default function FieldItem({layout}: {layout: LayoutItem}) {
  const card = layout as Field
  return <ValuesField fullWidth {...card.props} value={card.value} />
}
