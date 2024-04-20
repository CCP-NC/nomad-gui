import {Typography, TypographyProps} from '@mui/material'

import {AbstractItem, LayoutItem} from './Item'

export type Text = AbstractItem & {
  type: 'text'
  content: string
  props?: TypographyProps
}

export default function TextItem({element}: {element: LayoutItem}) {
  const text = element as Text
  return <Typography {...text.props}>{text.content}</Typography>
}
