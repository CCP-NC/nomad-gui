import {Box, Divider, styled} from '@mui/material'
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

export const NavDivider = styled(Divider, {
  name: 'NavDivider',
})(() => ({
  marginTop: 4,
}))

export default function Nav({children}: PropsWithChildren) {
  return (
    <Box
      sx={{
        height: '100%',
      }}
    >
      {children}
    </Box>
  )
}
