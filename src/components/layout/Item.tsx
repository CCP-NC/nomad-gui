import {GridProps, RegularBreakpoints} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2'
import {PropsWithChildren} from 'react'

import {Card} from './CardItem'
import {Container} from './ContainerItem'
import {Divider} from './DividerItem'
import {Field} from './FieldItem'
import {Quantity} from './QuantityItem'
import {RichText} from './RichTextItem'
import {SubSection} from './SubSectionItem'
import {Text} from './TextItem'

export type LayoutItem =
  | Text
  | Card
  | Container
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
  element,
  children,
  ...gridProps
}: {element: LayoutItem} & GridProps & PropsWithChildren) {
  const breakpointProps = {
    xs: element.xs,
    sm: element.sm,
    md: element.md,
    lg: element.lg,
    xl: element.xl,
  }
  return (
    <Grid sx={{flexGrow: 1}} {...breakpointProps} {...gridProps}>
      {children}
    </Grid>
  )
}
