import {
  Box,
  Button,
  CircularProgress,
  List,
  ListSubheader,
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
  /* When adjacent items share a group, a subheader is rendered before the
   * first item of each group. */
  getGroup?: (item: T) => string | undefined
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
  getGroup,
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
        {data.map((item, index) => {
          const group = getGroup?.(item)
          const previousGroup =
            index > 0 ? getGroup?.(data[index - 1]) : undefined
          return (
            <Fragment key={getKey(item, index)}>
              {group && group !== previousGroup && (
                <ListSubheader
                  disableSticky
                  component='div'
                  sx={{
                    bgcolor: 'background.paper',
                    lineHeight: 2.5,
                    typography: 'overline',
                    color: 'text.secondary',
                  }}
                >
                  {group}
                </ListSubheader>
              )}
              {render(item, index)}
            </Fragment>
          )
        })}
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
