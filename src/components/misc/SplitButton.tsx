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
  /** Accessible name for the disclosure that opens the menu. */
  menuButtonLabel?: string
}

export default function SplitButton({
  buttons,
  keepSelectionOnItemClick = true,
  menuButtonLabel = 'More actions',
  ...buttonGroupProps
}: SplitButtonProps & SxProps & ButtonGroupProps) {
  const [open, setOpen] = React.useState(false)
  const anchorRef = React.useRef<HTMLDivElement>(null)
  const menuButtonRef = React.useRef<HTMLButtonElement>(null)
  const menuId = `${React.useId()}-menu`
  const wasOpen = React.useRef(false)
  const [selectedIndex, setSelectedIndex] = React.useState(0)

  React.useEffect(() => {
    if (wasOpen.current && !open && document.activeElement === document.body) {
      menuButtonRef.current?.focus()
    }
    wasOpen.current = open
  }, [open])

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
    // Move focus to the menu trigger before invoking the action. An action
    // may open a dialog; that dialog then remembers the trigger as the element
    // to restore focus to when it closes.
    menuButtonRef.current?.focus()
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
          <Button
            ref={menuButtonRef}
            id={`${menuId}-button`}
            aria-label={menuButtonLabel}
            aria-haspopup='menu'
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            size='small'
            onClick={handleToggle}
            onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
              if (open && event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                setOpen(false)
                menuButtonRef.current?.focus()
              }
            }}
          >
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
                <MenuList
                  id={menuId}
                  autoFocusItem
                  onKeyDown={(event: React.KeyboardEvent<HTMLUListElement>) => {
                    if (event.key === 'Escape') {
                      event.preventDefault()
                      event.stopPropagation()
                      setOpen(false)
                      menuButtonRef.current?.focus()
                    }
                  }}
                >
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
