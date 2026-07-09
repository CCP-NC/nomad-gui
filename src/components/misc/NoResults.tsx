import {Box, Typography} from '@mui/material'
import {SxProps} from '@mui/system'
import {ReactNode} from 'react'

type NoResultsProps = {
  placeholder?: ReactNode
  sx?: SxProps
}

/**
 * Placeholder for cases where there is no data to show for e.g. a list, grid, or table.
 */
export const NoResults = ({placeholder, sx}: NoResultsProps) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 2,
        ...sx,
      }}
    >
      <Typography variant='body1' color='text.secondary'>
        {placeholder}
      </Typography>
    </Box>
  )
}
