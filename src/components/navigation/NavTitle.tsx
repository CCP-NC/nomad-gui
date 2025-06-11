import {Typography} from '@mui/material'

const NavTitle = ({children}: {children: React.ReactNode}) => {
  return (
    <Typography variant='h3' color='primary' sx={{mx: 2, mt: 1, mb: 0.5}}>
      {children}
    </Typography>
  )
}

export default NavTitle
