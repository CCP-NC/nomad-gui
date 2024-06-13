import ArrowDownIcon from '@mui/icons-material/ArrowDropDown'
import ArrowUpIcon from '@mui/icons-material/ArrowDropUp'
import {Box, Button, Tooltip} from '@mui/material'
import React from 'react'

import {SxProps} from '../../../utils/types'

/**
 * Displays simple pagination controls.
 */
type PaginationProps = {
  /**
   * Show 'More' button
   */
  showMore: boolean
  /**
   * Show 'Less' button
   */
  showLess: boolean
  /**
   * Disable more button
   */
  disableMore?: boolean
  /**
   * Disable less button
   */
  disableLess?: boolean
  /**
   * Show loading indicator in 'More' button
   */
  loadingMore?: boolean
  /**
   * 'More' button handler
   */
  onMore: () => void
  /**
   * 'Less' button handler
   */
  onLess: () => void
  /**
   * Visualization variant. 'standard' means no directional hints, 'up' and
   * 'down' will display directional hint icons in the buttons.
   */
  variant: 'standard' | 'up' | 'down'
} & SxProps

export default function Pagination({
  showMore,
  showLess,
  disableMore,
  disableLess,
  loadingMore,
  onMore,
  onLess,
  variant = 'standard',
  sx,
}: PaginationProps) {
  const moreIcon = {
    standard: null,
    down: <ArrowDownIcon />,
    up: <ArrowUpIcon />,
  }[variant]
  const lessIcon = {
    standard: null,
    down: <ArrowUpIcon />,
    up: <ArrowDownIcon />,
  }[variant]
  return (
    <Box display='flex' sx={sx}>
      {showMore && (
        <Tooltip
          title={
            loadingMore
              ? 'Loading...'
              : disableMore
              ? 'No more values available'
              : ''
          }
        >
          <span>
            <Button
              size='small'
              onClick={onMore}
              disabled={disableMore || loadingMore}
            >
              {moreIcon}Show more
            </Button>
          </span>
        </Tooltip>
      )}
      {showLess && (
        <Button size='small' disabled={disableLess} onClick={onLess}>
          {lessIcon}Show less
        </Button>
      )}
    </Box>
  )
}
