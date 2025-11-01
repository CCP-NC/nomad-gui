import {Alert, Box, CircularProgress} from '@mui/material'
import {useEffect} from 'react'
import InfiniteScroll from 'react-infinite-scroller'

import usePage from '../page/usePage'
import TextViewer from './TextViewer'
import {useFileContentsChunked} from './useFileContentsChunked'

type TextFileViewerProps = {
  /** Fully-resolved file URL. */
  file: string | null
  /** Chunk size in bytes (default 16 KiB). */
  chunkSize?: number
}

export default function TextFileViewer({
  file,
  chunkSize = 16 * 1024,
}: TextFileViewerProps) {
  const {text, hasMore, loadMore, reset, error} = useFileContentsChunked(
    file,
    chunkSize,
  )

  const {scrollRef} = usePage()

  useEffect(() => () => reset(), [reset])

  if (!file) return <TextViewer text='' />

  return (
    <>
      {error && (
        <Box sx={{px: 2, pt: 1}}>
          <Alert severity='error'>{error || 'Failed to load file.'}</Alert>
        </Box>
      )}

      <InfiniteScroll
        pageStart={0}
        initialLoad={false}
        loadMore={() => loadMore()}
        hasMore={hasMore && !error}
        useWindow={false}
        getScrollParent={() => scrollRef.current}
        threshold={300}
        loader={
          <Box
            key='loader'
            sx={{display: 'flex', justifyContent: 'center', py: 1}}
          >
            <CircularProgress size={20} />
          </Box>
        }
      >
        <TextViewer text={text} />
      </InfiniteScroll>
    </>
  )
}
