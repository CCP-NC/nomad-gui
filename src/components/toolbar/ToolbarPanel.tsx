import {Box, Button, Popover, Stack, Tooltip} from '@mui/material'
import React, {PropsWithChildren} from 'react'

import {SxProps} from '../../utils/types'
import {KeyboardArrowDownIcon} from '../misc/icons'

export type ToolbarPanelProps = PropsWithChildren<{
  icon?: React.ReactNode
  render?: React.ReactNode
  tooltip?: string
  collapsed?: boolean
}> &
  SxProps

export default function ToolbarPanel({
  icon,
  render,
  tooltip,
  collapsed,
  sx,
  children,
}: ToolbarPanelProps) {
  const [anchorEl, setAnchorEl] = React.useState<
    (EventTarget & HTMLButtonElement) | null
  >(null)

  return (
    <Stack direction='row' spacing={0} sx={{display: 'inline-flex', ...sx}}>
      {collapsed && render}
      {icon && !render && collapsed && (
        <Box
          display={'inline-flex'}
          data-testid={
            tooltip
              ? `collapsed-toolbar-panel-${tooltip}`
              : 'collapsed-toolbar-panel'
          }
        >
          <Tooltip title={tooltip}>
            <Button
              onClick={(event: React.MouseEvent<HTMLButtonElement>) =>
                setAnchorEl(event.currentTarget)
              }
              size={'small'}
              color={'inherit'}
              sx={{
                paddingTop: 0,
                paddingBottom: 0,
                height: 'inherit',
                '& .css-cstir9-MuiButton-startIcon': {margin: 0},
                '& .css-jcxoq4-MuiButton-endIcon': {margin: 0},
              }}
              startIcon={icon}
              endIcon={<KeyboardArrowDownIcon />}
              aria-label={tooltip}
            />
          </Tooltip>
          <Popover
            open={Boolean(anchorEl)}
            anchorEl={anchorEl}
            onClose={() => setAnchorEl(null)}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left',
            }}
          >
            {children}
          </Popover>
        </Box>
      )}
      {!collapsed && children}
    </Stack>
  )
}
