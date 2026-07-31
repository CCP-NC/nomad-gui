import {
  Box,
  Button,
  CircularProgress,
  List,
  Paper,
  PaperProps,
} from '@mui/material'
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
  /* Shows a "Load more" button at the bottom of the list when there are more
   * items to load. Requires onLoadMore to be set. */
  hasMore?: boolean
  /* Called when the "Load more" button is clicked. */
  onLoadMore?: () => void
  /* Shows a spinner in the "Load more" button while more items are loading. */
  isLoadingMore?: boolean
  sx?: PaperProps['sx']
}

function ListView<T>({
  data,
  render,
  getKey,
  placeholder = 'No results found',
  hasMore,
  onLoadMore,
  isLoadingMore,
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
      {hasMore && onLoadMore && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            borderTop: '1px solid',
            borderColor: 'divider',
            p: 1,
          }}
        >
          <Button
            onClick={onLoadMore}
            disabled={isLoadingMore}
            variant='contained'
            startIcon={
              isLoadingMore ? (
                <CircularProgress size={16} color='inherit' />
              ) : undefined
            }
          >
            Load More
          </Button>
        </Box>
      )}
    </Paper>
  )
}

export default ListView
