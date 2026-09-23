import {Box} from '@mui/material'
import {AnimationEvent, PropsWithChildren, useState} from 'react'

/**
 * Fades route content in after a pending route has resolved.
 */
export default function PageTransition({
  children,
  animate = true,
}: PropsWithChildren<{animate?: boolean}>) {
  const [animating, setAnimating] = useState(animate)

  return (
    <Box
      onAnimationEnd={(event: AnimationEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget) setAnimating(false)
      }}
      sx={{
        width: '100%',
        minWidth: 0,
        minHeight: 0,
        animation: animating ? 'nomad-page-enter 160ms ease-out both' : 'none',
        '@keyframes nomad-page-enter': {
          from: {opacity: 0},
          to: {opacity: 1},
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
