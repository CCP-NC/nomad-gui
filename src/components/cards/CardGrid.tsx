import {Grid2 as Grid} from '@mui/material'
import {Children} from 'react'

export type CardGridProps = {
  children: React.ReactNode
  containerProps?: object
  itemProps?: object
}

export default function CardGrid({
  children,
  containerProps,
  itemProps,
}: CardGridProps) {
  const childrenArray = Children.toArray(children)
  return (
    <Grid container spacing={2} alignItems={'stretch'} {...containerProps}>
      {childrenArray.map((child, i) => (
        <Grid key={i} size={{xs: 12, sm: 6, md: 4, lg: 3}} {...itemProps}>
          {child}
        </Grid>
      ))}
    </Grid>
  )
}
