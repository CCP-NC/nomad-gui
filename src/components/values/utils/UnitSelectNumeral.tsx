import {Box, IconButton} from '@mui/material'
import {Unit as MathjsUnit} from 'mathjs'
import {useCallback, useMemo} from 'react'

import {assert} from '../../../utils/utils'
import {LinkedIcon, UnlinkedIcon} from '../../misc/icons'
import UnitSelect, {UnitSelectProps} from '../../units/UnitSelect'
import * as units from '../../units/units'
import ContainerProps from '../containers/ContainerProps'
import useProps from './useProps'

export type UnitSelectNumeralProps = {
  variant?: 'edit' | 'standard'
  unitSelectProps?: Partial<UnitSelectProps>
} & ContainerProps<unknown>

/**
 * A unit select action for numeral values.
 */
export default function UnitSelectNumeral({
  variant = 'edit',
  ...props
}: UnitSelectNumeralProps) {
  const {
    label,
    error,
    onError,
    displayUnitLocked,
    onDisplayUnitLockedChange,
    displayUnit,
    onDisplayUnitChange,
    onBlur,
    onFocus,
    unitSelectProps,
  } = useProps(props)

  const unitValue = useMemo(() => {
    assert(!!displayUnit, 'unit or displayUnit must be defined to use Unit')
    return units.unit(displayUnit)
  }, [displayUnit])

  const autocompleteProps = useMemo(
    () => ({
      onBlur,
      onFocus,
      sx: {
        width: 80,
        // The Autocomplete root is a block with the inline-flex TextField
        // inside a line box. Its baseline would come from the line box strut
        // and not from the input text. As flex, it exports the input baseline,
        // which lets parents align the unit with other text via baseline.
        display: 'flex',
      },
    }),
    [onBlur, onFocus],
  )

  const handleChange = useCallback(
    (unit: MathjsUnit) => {
      onDisplayUnitChange(unit.formatUnits())
    },
    [onDisplayUnitChange],
  )

  const handleLockedClicked = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation()
      onDisplayUnitLockedChange?.(!displayUnitLocked)
    },
    [displayUnitLocked, onDisplayUnitLockedChange],
  )

  const lockedButton = displayUnitLocked !== undefined && (
    <IconButton size='small' onClick={handleLockedClicked} aria-label='lock'>
      {displayUnitLocked ? <LinkedIcon /> : <UnlinkedIcon />}
    </IconButton>
  )

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'row',
        flexWrap: 'nowrap',
      }}
    >
      {lockedButton}
      <UnitSelect
        textFieldProps={{
          size: 'small',
          margin: 'none',
          label: label && 'unit',
          hiddenLabel: !label,
          variant: variant === 'edit' ? 'filled' : 'standard',
          sx:
            variant === 'edit'
              ? undefined
              : {
                  '& .MuiInput-underline:before': {
                    borderBottom: 'none',
                  },
                  '& .MuiInputBase-hiddenLabel': {
                    paddingTop: 0,
                  },
                  '& .MuiInput-root': {
                    paddingBottom: 0,
                  },
                  // Autocomplete uses an asymmetric padding (2px 4px 3px 0)
                  // which shifts the unit up relative to the value.
                  '& .MuiInput-root.MuiInputBase-sizeSmall .MuiInputBase-input.MuiInput-input':
                    {
                      paddingBottom: '2px',
                    },
                },
        }}
        {...unitSelectProps}
        unit={unitValue}
        onChange={handleChange}
        error={error}
        onError={onError}
        autocompleteProps={autocompleteProps}
      />
    </Box>
  )
}
