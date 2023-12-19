import {Check} from '@mui/icons-material'
import {
  Box,
  Chip,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material'
import React, {useCallback, useState} from 'react'

import {SxProps} from '../../../../utils/types'
import useUnit, {UnitContextValue} from '../useUnit'

/**
 * An action to copy the content to clipboard.
 * This component can only be used within the Value context.
 */
const Unit = function Unit(props: SxProps) {
  const {sx} = props
  const {
    valueUnit: unit,
    compatibleUnits,
    setValueUnit,
  } = useUnit() as UnitContextValue
  const anchorRef = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  const handleClose = (event: Event | React.SyntheticEvent) => {
    if (
      anchorRef.current &&
      anchorRef.current.contains(event.target as HTMLElement)
    ) {
      return null
    }
    setOpen(false)
  }

  const handleItemClick = useCallback(
    (unit: string) => {
      setValueUnit(unit)
    },
    [setValueUnit],
  )

  return (
    <Box>
      <Tooltip title={unit}>
        <Chip
          clickable
          ref={anchorRef}
          label={unit}
          color='primary'
          size='small'
          variant='outlined'
          onClick={() => setOpen((open) => !open)}
          sx={sx}
        />
      </Tooltip>
      {compatibleUnits && (
        <Menu open={open} anchorEl={anchorRef.current} onClose={handleClose}>
          {compatibleUnits.map((unitLabel: string, index: number) => (
            <MenuItem
              key={index}
              value={unitLabel}
              onClick={() => handleItemClick(unitLabel)}
            >
              {unitLabel === unit && (
                <ListItemIcon>
                  <Check />
                </ListItemIcon>
              )}
              {unitLabel === unit ? (
                unitLabel
              ) : (
                <ListItemText inset>{unitLabel}</ListItemText>
              )}
            </MenuItem>
          ))}
        </Menu>
      )}
    </Box>
  )
}

export default Unit
