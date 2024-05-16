import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import {Avatar, LinearProgress} from '@mui/material'
import Box from '@mui/material/Box'
import CssBaseline from '@mui/material/CssBaseline'
import Divider from '@mui/material/Divider'
import MuiDrawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton, {ListItemButtonProps} from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import {CSSObject, Theme, styled} from '@mui/material/styles'
import * as React from 'react'

import {SxProps} from '../../utils/types'
import {Analyze, Explore, Manage, Menu} from '../icons'
import Link from '../routing/Link'
import Outlet from '../routing/Outlet'
import useRoute from '../routing/useRoute'
import {ColorModeToggle, Logo} from '../theme/Theme'

export function LoadingIndicator({sx}: SxProps) {
  const {isLoading} = useRoute()
  if (!isLoading) {
    return null
  }
  return <LinearProgress sx={sx} />
}

const drawerWidth = 160

const sharedMixin = (theme: Theme): CSSObject => ({
  background: theme.palette.primary.dark,
  border: 'none',
})

const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
  ...sharedMixin(theme),
})

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(8)} + 1px)`,
  ...sharedMixin(theme),
})

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({theme, open}) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  ...(open && {
    ...openedMixin(theme),
    '& .MuiDrawer-paper': openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    '& .MuiDrawer-paper': closedMixin(theme),
  }),
  '& .MuiDivider-root': {
    marginLeft: theme.spacing(1),
    marginRight: theme.spacing(1),
    borderColor: theme.palette.primary.contrastText,
  },
}))

type MenuItemProps = {
  label: string
  open?: boolean
  icon: React.ReactNode
  to?: string
} & ListItemButtonProps

function MenuItem({label, open, icon, ...listItemButtonProps}: MenuItemProps) {
  return (
    <ListItem key={label} disablePadding sx={{display: 'block'}}>
      <ListItemButton
        sx={{
          minHeight: 48,
          justifyContent: open ? 'initial' : 'center',
          px: 2.5,
          '& .MuiListItemIcon-root': {
            color: 'primary.contrastText',
          },
          '& .MuiListItemText-root': {
            color: 'primary.contrastText',
          },
        }}
        {...listItemButtonProps}
      >
        <ListItemIcon
          sx={{
            minWidth: 0,
            mr: open ? 3 : 'auto',
            justifyContent: 'center',
          }}
        >
          {icon}
        </ListItemIcon>
        <ListItemText primary={label} sx={{opacity: open ? 1 : 0}} />
      </ListItemButton>
    </ListItem>
  )
}

export default function App({children}: React.PropsWithChildren) {
  const [open, setOpen] = React.useState(false)

  const handleDrawerChange = () => {
    setOpen((prev) => !prev)
  }

  return (
    <Box sx={{display: 'flex', height: '100%'}}>
      <CssBaseline />
      <LoadingIndicator
        sx={{position: 'absolute', top: -1, left: -1, right: -1, zIndex: 10000}}
      />
      <Drawer variant='permanent' open={open}>
        <Logo sx={{margin: 1.5}} />
        <Divider />
        <MenuItem
          label=''
          open={open}
          icon={open ? <ChevronLeftIcon /> : <Menu />}
          onClick={handleDrawerChange}
        />
        <Divider />
        <List>
          <MenuItem
            label='Manage'
            open={open}
            icon={<Manage />}
            component={Link}
            to='/uploads'
          />
          <MenuItem
            label='Explore'
            open={open}
            icon={<Explore />}
            component={Link}
            to='/explore'
          />
          <MenuItem
            label='Analyze'
            open={open}
            icon={<Analyze />}
            component={Link}
            to='/analyze'
          />
        </List>
        <Box sx={{flexGrow: 1}} />
        <Box sx={{margin: 1.5}}>
          <ColorModeToggle sx={{color: 'primary.contrastText'}} />
        </Box>
        <Box sx={{margin: 1.5}}>
          <Avatar
            sx={{
              bgcolor: 'primary.contrastText',
              color: 'primary.main',
            }}
          >
            MS
          </Avatar>
        </Box>
      </Drawer>
      <Box component='main' sx={{flexGrow: 1}}>
        {children || <Outlet />}
      </Box>
    </Box>
  )
}
