import {
  Box,
  Divider,
  Drawer,
  IconButton,
  type SxProps,
  type Theme,
  Typography,
} from '@mui/material'
import {ReactNode} from 'react'

import {DrawerWidth, drawerWidths} from '../../constants'
import {CloseIcon} from '../misc/icons'

type PageDrawerProps = {
  open: boolean
  onClose: () => void
  title: ReactNode
  titleIcon?: ReactNode
  headerActions?: ReactNode
  subHeader?: ReactNode
  /**
   * How wide the drawer is above the `sm` breakpoint. Pick one of the shared
   * `drawerWidths` instead of a new number.
   */
  width?: DrawerWidth
  children: ReactNode
  anchor?: 'left' | 'right' | 'top' | 'bottom'
  disableContentPadding?: boolean
  sx?: SxProps<Theme>
}

export default function PageDrawer({
  open,
  onClose,
  title,
  titleIcon,
  headerActions,
  subHeader,
  width = drawerWidths.standard,
  anchor = 'right',
  children,
  disableContentPadding = false,
  sx,
}: PageDrawerProps) {
  return (
    <Drawer
      anchor={anchor}
      open={open}
      onClose={onClose}
      sx={sx}
      slotProps={{
        paper: {
          sx: {
            width: {xs: '100%', sm: width},
            maxWidth: '100vw',
            display: 'flex',
            flexDirection: 'column',
          },
        },
      }}
    >
      <Box sx={{display: 'flex', alignItems: 'center', px: 2.5, py: 1.5}}>
        {titleIcon && (
          <Box sx={{display: 'flex', alignItems: 'center', mr: 1}}>
            {titleIcon}
          </Box>
        )}
        <Box sx={{flex: 1, minWidth: 0}}>
          {typeof title === 'string' ? (
            <Typography variant='h5' sx={{fontWeight: 700}}>
              {title}
            </Typography>
          ) : (
            title
          )}
        </Box>
        {headerActions}
        <IconButton onClick={onClose} size='small' aria-label='Close drawer'>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />
      {subHeader}
      <Box
        sx={{p: disableContentPadding ? 0 : 2.5, overflowY: 'auto', flex: 1}}
      >
        {children}
      </Box>
    </Drawer>
  )
}
