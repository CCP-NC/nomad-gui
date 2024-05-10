import {DividerProps, Divider as MUIDivider} from '@mui/material'

import {AbstractItem, LayoutItem} from './Layout'

export type Divider = AbstractItem & {
  type: 'divider'
  props?: DividerProps
}

export default function DividerItem({layout}: {layout: LayoutItem}) {
  const divider = layout as Divider
  return <MUIDivider {...divider.props} />
}
