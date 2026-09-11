import {IconButton} from '@mui/material'
import {Box, SxProps, Theme} from '@mui/system'

import {
  FirstPageIcon,
  KeyboardArrowLeftIcon,
  KeyboardArrowRightIcon,
  LastPageIcon,
} from '../misc/icons'

export type PaginationType = {
  page_size: number
  order: string
  page: number
  total: number
}
interface PaginationProps {
  nestedLevel?: number
  pagination: PaginationType
  loadPage: ((page: number) => Promise<void>) | ((page: number) => void)
  items: number
  baseTestId: string
  /** Extra styles merged onto the root container, e.g. to keep it visible
   * within a horizontally scrollable ancestor. */
  sx?: SxProps<Theme>
}

const LEVEL_SCALES: Record<number, number> = {
  0: 1.2,
  1: 1.0,
  2: 0.9,
  3: 0.8,
}

/**
 * A custom pagination component that displays page navigation controls and information about the current page.
 * It is intended to be used for pagination inside file tree, archive list subsections, etc.
 * It is expected the page to start at 1.
 * The component adjusts its size based on the `nestedLevel` prop, which can be between 0 and 3. The higher the nested level, the smaller the pagination controls.
 */
const Pagination = ({
  nestedLevel = 0,
  pagination,
  items,
  loadPage,
  baseTestId,
  sx,
}: PaginationProps) => {
  const clampedLevel = Math.min(3, Math.max(0, nestedLevel))
  const scale = LEVEL_SCALES[clampedLevel]
  // page starts at 1
  const {total, page_size, page} = pagination
  const calculatedTotalPages = Math.ceil(total / page_size)
  const leftCount = page_size * (page - 1) + 1
  const rightCount = leftCount + Math.min(page_size, items) - 1

  return (
    <Box
      sx={{
        padding: `${5 * scale}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: `${3 * scale}px`,
        gap: `${6 * scale}px`,
        ...sx,
      }}
      data-testid={`pagination-${baseTestId}-container`}
    >
      <IconButton
        size='small'
        aria-label='go-to-first-page'
        sx={{transform: `scale(${scale})`}}
        disabled={page <= 1}
        onClick={() => loadPage(1)}
      >
        <FirstPageIcon />
      </IconButton>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: `${3 * scale}px`,
        }}
      >
        <IconButton
          size='small'
          aria-label='go-to-previous-page'
          sx={{transform: `scale(${scale})`}}
          disabled={page <= 1}
          onClick={() => loadPage(page - 1)}
        >
          <KeyboardArrowLeftIcon />
        </IconButton>
        <Box sx={{fontSize: `${scale}rem`, whiteSpace: 'nowrap'}}>
          {leftCount}-{rightCount} of {total}
        </Box>
        <IconButton
          size='small'
          aria-label='go-to-next-page'
          sx={{transform: `scale(${scale})`}}
          onClick={() => loadPage(page + 1)}
          disabled={page >= calculatedTotalPages}
        >
          <KeyboardArrowRightIcon />
        </IconButton>
      </Box>
      <IconButton
        size='small'
        aria-label='go-to-last-page'
        sx={{transform: `scale(${scale})`}}
        onClick={() => loadPage(calculatedTotalPages)}
        disabled={page >= calculatedTotalPages}
      >
        <LastPageIcon />
      </IconButton>
    </Box>
  )
}
export default Pagination
