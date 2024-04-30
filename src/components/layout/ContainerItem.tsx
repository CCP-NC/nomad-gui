import Grid from '@mui/material/Unstable_Grid2'

import Item, {AbstractContainer, LayoutItem} from './Item'
import {Layout} from './Layout'

export type Container = AbstractContainer & {
  type: 'container'
}

export default function ContainerItem({layout}: {layout: LayoutItem}) {
  const container = layout as Container
  return (
    <Grid container spacing={2}>
      {container.children.map((child, index) => (
        <Item layout={child} key={index}>
          <Layout layout={child} />
        </Item>
      ))}
    </Grid>
  )
}
