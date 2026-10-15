import {IconButton, Menu, Tooltip} from '@mui/material'
import {MouseEvent, ReactNode, useState} from 'react'

import {MoreVertIcon} from '../misc/icons'

/**
 * The context menu button of a table row. Clicking any item in the menu closes
 * it, regardless of what the item is.
 */
export default function RowContextMenu({children}: {children: ReactNode}) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const close = () => setAnchorEl(null)

  return (
    <>
      <Tooltip title='Row actions'>
        <IconButton
          aria-label='Row actions'
          size='small'
          onClick={(event: MouseEvent<HTMLElement>) =>
            setAnchorEl(event.currentTarget)
          }
        >
          <MoreVertIcon />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={!!anchorEl}
        onClose={close}
        onClick={close}
        disableScrollLock
      >
        {children}
      </Menu>
    </>
  )
}
