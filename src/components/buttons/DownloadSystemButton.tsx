import {IconButton} from '@mui/material'
import React, {ComponentProps, useCallback, useState} from 'react'

import {DownloadSystemMenu} from './DownloadSystemMenu'

interface DownloadSystemButtonProps extends ComponentProps<typeof IconButton> {
  entryId: string
  path: string
  anchorEl: unknown
  onClose?: () => void
}

/*
 * Button for downloading a specific system.
 */
export const DownloadSystemButton = React.memo(
  React.forwardRef<HTMLButtonElement, DownloadSystemButtonProps>(
    ({entryId, path, ...rest}, ref) => {
      const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
      const openMenu = useCallback(
        (event: React.MouseEvent<HTMLButtonElement>) => {
          setAnchorEl(event.currentTarget)
        },
        [],
      )
      return (
        <>
          <IconButton size='small' onClick={openMenu} {...rest} ref={ref} />
          <DownloadSystemMenu
            entryId={entryId}
            path={path}
            anchorEl={anchorEl}
            onClose={() => setAnchorEl(null)}
          />
        </>
      )
    },
  ),
)
