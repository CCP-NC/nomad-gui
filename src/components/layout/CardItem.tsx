import {
  CardContent,
  CardHeader,
  CardProps,
  Card as MUICard,
} from '@mui/material'

import ContainerItem from './ContainerItem'
import {AbstractContainer, LayoutItem} from './Item'
import useCard from './useLayoutProps'

export type Card = AbstractContainer & {
  type: 'card'
  title?: string
  props?: CardProps
}

export default function CardItem({layout}: {layout: LayoutItem}) {
  const card = layout as Card
  const {title} = card
  const {action} = useCard()
  return (
    <MUICard sx={{width: '100%', height: '100%'}}>
      {(title || action) && <CardHeader title={title} action={action} />}
      <CardContent>
        <ContainerItem layout={card} />
      </CardContent>
    </MUICard>
  )
}
