import {Box} from '@mui/material'
import {PropsWithChildren} from 'react'

export function NavCurrent({children}: PropsWithChildren) {
  return (
    <Box
      sx={{
        borderBottom: 'none',
        backgroundColor: (theme) => theme.palette.background.default,
      }}
    >
      {children}
    </Box>
  )
}

export default function Nav({children}: PropsWithChildren) {
  return (
    <Box
      sx={{
        height: '100%',
        '&>div': {
          borderBottom: '1px solid',
          borderBottomColor: (theme) => theme.palette.divider,
        },
      }}
    >
      {children}
    </Box>
  )
}
