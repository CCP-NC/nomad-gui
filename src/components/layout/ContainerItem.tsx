import {Box} from '@mui/material'
import Grid from '@mui/material/Unstable_Grid2'

import {AbstractContainer, Item, LayoutItem} from './Layout'
import {Layout} from './Layout'

export type Container = AbstractContainer & {
  type: 'container'
  variant?: 'grid' | 'flex'
}

export default function ContainerItem({layout}: {layout: LayoutItem}) {
  const container = layout as Container
  const {children, variant = 'grid'} = container
  if (variant === 'flex') {
    return (
      <Box sx={{display: 'flex', flexDirection: 'row', gap: 2}}>
        {children.map((child, index) => (
          <Box key={index} sx={{...(child.grow && {flexGrow: 1})}}>
            <Layout layout={child} />
          </Box>
        ))}
      </Box>
    )
  } else {
    return (
      <Grid container spacing={2}>
        {children.map((child, index) => (
          <Item layout={child} key={index}>
            <Layout layout={child} />
          </Item>
        ))}
      </Grid>
    )
  }
}
