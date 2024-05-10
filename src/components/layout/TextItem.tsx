import {Typography, TypographyProps} from '@mui/material'

import {AbstractItem, LayoutItem} from './Layout'

export type Text = AbstractItem & {
  type: 'text'
  content: string
  props?: TypographyProps
}

export default function TextItem({layout}: {layout: LayoutItem}) {
  const text = layout as Text
  return <Typography {...text.props}>{text.content}</Typography>
}
