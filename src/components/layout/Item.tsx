import {GridProps, RegularBreakpoints} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2'
import {PropsWithChildren} from 'react'

import {Quantity} from '../editor/QuantityEditor'
import {RichText} from '../editor/RichTextEditor'
import {SubSection} from '../editor/SubSectionEditor'
import {Card} from './CardItem'
import {Container} from './ContainerItem'
import {Divider} from './DividerItem'
import {Field} from './FieldItem'
import {Text} from './TextItem'

export type LayoutItem =
  | Text
  | Container
  | Card
  | Field
  | Divider
  | Quantity
  | RichText
  | SubSection

export type AbstractItem = {
  type: string
} & RegularBreakpoints

export type AbstractContainer = AbstractItem & {
  children: LayoutItem[]
}

export default function Item({
  layout,
  children,
  ...gridProps
}: {layout: LayoutItem} & GridProps & PropsWithChildren) {
  const breakpointProps = {
    xs: layout.xs,
    sm: layout.sm,
    md: layout.md,
    lg: layout.lg,
    xl: layout.xl,
  }
  return (
    <Grid sx={{flexGrow: 1}} {...breakpointProps} {...gridProps}>
      {children}
    </Grid>
  )
}
