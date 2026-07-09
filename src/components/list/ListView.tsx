import {List, Paper, PaperProps} from '@mui/material'
import {Fragment, Key, ReactNode} from 'react'

import {NoResults} from '../misc/NoResults'

export interface ListViewProps<T> {
  /* Items to render. */
  data: T[]
  /* Renders a single item into a list row. */
  render: (item: T, index: number) => ReactNode
  /* Returns a stable React key for an item. */
  getKey: (item: T, index: number) => Key
  /* Message shown when there is no data. */
  placeholder?: ReactNode
  sx?: PaperProps['sx']
}

function ListView<T>({
  data,
  render,
  getKey,
  placeholder = 'No results found',
  sx,
}: ListViewProps<T>) {
  if (!data?.length) return <NoResults placeholder={placeholder} />

  return (
    <Paper sx={sx}>
      <List
        disablePadding
        sx={{
          '& > *:not(:last-child)': {
            borderBottom: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        {data.map((item, index) => (
          <Fragment key={getKey(item, index)}>{render(item, index)}</Fragment>
        ))}
      </List>
    </Paper>
  )
}

export default ListView
