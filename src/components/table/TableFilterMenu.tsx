import React, {useState} from 'react'
import {Button, Menu, MenuItem} from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import CheckIcon from '@mui/icons-material/Check'

import {Link} from 'wouter'

export interface FilterMenuOption {
  label: string
  to: string
  selected?: boolean
}

interface FilterMenuProps {
  title: string
  rowsSelected: boolean
  options: FilterMenuOption[]
}

export default function TableFilterMenu(props: FilterMenuProps) {
  const {rowsSelected, title, options} = props
  const color = rowsSelected ? 'primary.main' : 'default'
  const bgcolor = rowsSelected ? 'background.paper' : 'default'

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const open = Boolean(anchorEl)

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  return (
    <div>
      <Button
        aria-haspopup='true'
        aria-expanded={open ? 'true' : undefined}
        onClick={handleClick}
        endIcon={open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
        variant={rowsSelected ? 'contained' : 'outlined'}
        size='small'
        sx={{
          marginX: 1,
          marginY: 0.5, // This is a crutch, MTR doesn't expose align items of toolbar flexbox
          color: color,
          bgcolor: bgcolor,

          '&:hover': {
            bgcolor: bgcolor,
          },
        }}
      >
        {title}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          // make menu as wide as the button
          sx: {width: anchorEl && anchorEl.offsetWidth},
        }}
      >
        {options.map((option, index) => (
          <MenuItem
            key={index}
            component={Link}
            to={option.to}
            disableRipple
            sx={{
              bgcolor: option.selected ? 'primary.light' : 'background.paper',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            {option.label}
            {option.selected && <CheckIcon />}
          </MenuItem>
        ))}
      </Menu>
    </div>
  )
}
