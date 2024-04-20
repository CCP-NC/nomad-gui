import Grid from '@mui/material/Unstable_Grid2'

import Item, {AbstractContainer, LayoutItem} from './Item'
import {Layout} from './Layout'

export type Container = AbstractContainer & {
  type: 'container'
}

export default function ContainerItem({element}: {element: LayoutItem}) {
  const container = element as Container
  return (
    <Grid container spacing={2}>
      {container.children.map((child, index) => (
        <Item element={child} key={index}>
          <Layout element={child} />
        </Item>
      ))}
    </Grid>
  )
}
