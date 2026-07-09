import {Grid, GridProps} from '@mui/material'
import {Key, ReactNode} from 'react'

import {NoResults} from '../misc/NoResults'

export interface GridViewProps<T> {
  /* Items to render. */
  data: T[]
  /* Renders a single item into a grid cell. */
  render: (item: T, index: number) => ReactNode
  /* Returns a stable React key for an item. */
  getKey: (item: T, index: number) => Key
  /* Responsive size of each grid cell. */
  size?: GridProps['size']
  /* Spacing between grid cells. */
  spacing?: GridProps['spacing']
  /* Message shown when there is no data. */
  placeholder?: ReactNode
  sx?: GridProps['sx']
}

function GridView<T>({
  data,
  render,
  getKey,
  size = {xs: 12, sm: 6, md: 4, lg: 3},
  spacing = 2,
  placeholder = 'No results found',
  sx,
}: GridViewProps<T>) {
  if (!data?.length) return <NoResults placeholder={placeholder} />

  return (
    <Grid container spacing={spacing} sx={sx}>
      {data.map((item, index) => (
        <Grid key={getKey(item, index)} size={size}>
          {render(item, index)}
        </Grid>
      ))}
    </Grid>
  )
}

export default GridView
