import RemoveIcon from '@mui/icons-material/Clear'
import {
  CardContent,
  CardHeader,
  CardProps,
  IconButton,
  Card as MUICard,
} from '@mui/material'

import ContainerItem from './ContainerItem'
import {AbstractContainer, LayoutItem} from './Item'
import useSubSectionItem from './useSubSectionItem'

export type Card = AbstractContainer & {
  type: 'card'
  title?: string
  props?: CardProps
}

export default function CardItem({element}: {element: LayoutItem}) {
  const card = element as Card
  const {title} = card
  const {remove} = useSubSectionItem()
  return (
    <MUICard sx={{width: '100%', height: '100%'}}>
      {(title || remove) && (
        <CardHeader
          title={title}
          action={
            remove && (
              <IconButton onClick={remove}>
                <RemoveIcon />
              </IconButton>
            )
          }
        />
      )}
      <CardContent>
        <ContainerItem element={card} />
      </CardContent>
    </MUICard>
  )
}
