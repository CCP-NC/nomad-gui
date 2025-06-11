import {AbstractContainer} from './Layout'

export type Condition = AbstractContainer & {
  type: 'condition'
  query: object
}

export default function ConditionItem() {
  return null
}
