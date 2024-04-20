import {DividerProps, Divider as MUIDivider} from '@mui/material'

import {AbstractItem, LayoutItem} from './Item'

export type Divider = AbstractItem & {
  type: 'divider'
  props?: DividerProps
}

export default function DividerItem({element}: {element: LayoutItem}) {
  const divider = element as Divider
  return <MUIDivider {...divider.props} />
}
