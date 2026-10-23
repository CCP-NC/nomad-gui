import {
  Button,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {Link} from '@tanstack/react-router'
import {MouseEvent, useId, useState} from 'react'

import {GoToIcon, MoreVertIcon} from '../../components/misc/icons'

export default function EntryFileActions({to}: {to: string}) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const id = useId()
  const open = Boolean(anchorEl)

  if (!isMobile) {
    return (
      <Button
        variant='contained'
        component={Link}
        to={to}
        endIcon={<GoToIcon />}
      >
        Go to file
      </Button>
    )
  }

  return (
    <>
      <Tooltip title='Entry actions'>
        <IconButton
          id={`${id}-button`}
          size='small'
          tabIndex={0}
          aria-label='Entry actions'
          aria-haspopup='menu'
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={(event: MouseEvent<HTMLButtonElement>) =>
            setAnchorEl(event.currentTarget)
          }
        >
          <MoreVertIcon />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
        transformOrigin={{vertical: 'top', horizontal: 'right'}}
        slotProps={{
          list: {id, 'aria-labelledby': `${id}-button`},
          paper: {sx: {minWidth: 200}},
        }}
      >
        <MenuItem component={Link} to={to} onClick={() => setAnchorEl(null)}>
          Go to file
        </MenuItem>
      </Menu>
    </>
  )
}
