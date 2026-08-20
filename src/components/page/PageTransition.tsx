import {Box} from '@mui/material'
import {PropsWithChildren} from 'react'

/**
 * Gives route content a small, consistent entrance transition after a pending
 * route has resolved. The movement is deliberately subtle so the layout does
 * not feel like it is shifting underneath the user.
 */
export default function PageTransition({children}: PropsWithChildren) {
  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        minHeight: 0,
        animation: 'nomad-page-enter 160ms ease-out both',
        '@keyframes nomad-page-enter': {
          from: {opacity: 0, transform: 'translateY(4px)'},
          to: {opacity: 1, transform: 'translateY(0)'},
        },
        '@media (prefers-reduced-motion: reduce)': {
          animation: 'none',
        },
      }}
    >
      {children}
    </Box>
  )
}
