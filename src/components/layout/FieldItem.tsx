import {FieldProps} from '../values/Field/Field'
import ValuesField from '../values/Field/Field'
import {ValueType} from '../values/utils'
import {AbstractItem, LayoutItem} from './Item'

export type Field = AbstractItem & {
  type: 'field'
  value: ValueType
  props?: FieldProps
}

export default function FieldItem({element}: {element: LayoutItem}) {
  const card = element as Field
  return <ValuesField fullWidth {...card.props} value={card.value} />
}
