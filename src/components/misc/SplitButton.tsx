import {SxProps} from '@mui/material'
import {Popper} from '@mui/material'
import Button, {ButtonProps} from '@mui/material/Button'
import ButtonGroup, {ButtonGroupProps} from '@mui/material/ButtonGroup'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import Grow from '@mui/material/Grow'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Paper from '@mui/material/Paper'
import * as React from 'react'

import {ArrowDropDownIcon} from '../misc/icons'

export type SplitButtonProps = {
  buttons: (Omit<ButtonProps, 'onClick'> & {onClick?: () => void})[]
  keepSelectionOnItemClick?: boolean
}

export default function SplitButton({
  buttons,
  keepSelectionOnItemClick = true,
  ...buttonGroupProps
}: SplitButtonProps & SxProps & ButtonGroupProps) {
  const [open, setOpen] = React.useState(false)
  const anchorRef = React.useRef<HTMLDivElement>(null)
  const [selectedIndex, setSelectedIndex] = React.useState(0)

  const handleClick = () => {
    buttons[selectedIndex].onClick?.()
  }

  const handleMenuItemClick = (
    event: React.MouseEvent<HTMLLIElement | HTMLButtonElement, MouseEvent>,
    index: number,
  ) => {
    if (keepSelectionOnItemClick) {
      setSelectedIndex(index)
    }
    setOpen(false)
    buttons[index].onClick?.()
  }

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen)
  }

  const handleClose = (event: Event) => {
    if (
      anchorRef.current &&
      anchorRef.current.contains(event.target as HTMLElement)
    ) {
      return
    }

    setOpen(false)
  }

  return (
    <>
      <ButtonGroup {...buttonGroupProps} ref={anchorRef}>
        <Button onClick={handleClick} {...buttons[selectedIndex]} />
        {buttons.length > 1 && (
          <Button size='small' onClick={handleToggle}>
            <ArrowDropDownIcon />
          </Button>
        )}
      </ButtonGroup>
      <Popper
        sx={{
          zIndex: 10,
        }}
        open={open}
        anchorEl={anchorRef.current}
        placement='bottom-end'
        transition
        disablePortal
      >
        {({TransitionProps, placement}) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin:
                placement === 'bottom' ? 'center top' : 'center bottom',
            }}
          >
            <Paper>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList autoFocusItem>
                  {buttons.map((button, index) => (
                    <MenuItem
                      key={index}
                      selected={index === selectedIndex}
                      onClick={(event: React.MouseEvent<HTMLButtonElement>) =>
                        handleMenuItemClick(event, index)
                      }
                      disabled={button.disabled}
                    >
                      {button.children}
                    </MenuItem>
                  ))}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </>
  )
}
