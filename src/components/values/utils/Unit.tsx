import {Unit as MathjsUnit} from 'mathjs'
import {useCallback, useMemo} from 'react'

import {assert} from '../../../utils/utils'
import UnitSelect from '../../units/UnitSelect'
import * as units from '../../units/units'
import ContainerProps from '../containers/ContainerProps'
import useProps from './useProps'

export default function Unit({...props}: ContainerProps<unknown>) {
  const {
    error,
    onError,
    displayUnitLocked,
    onDisplayUnitLockedChange,
    displayUnit,
    onDisplayUnitChange,
    onBlur,
    onFocus,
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
        marginLeft: 1,
        width: 120,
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

  return (
    <UnitSelect
      unit={unitValue}
      onChange={handleChange}
      error={error}
      onError={onError}
      locked={displayUnitLocked}
      onLockedChange={onDisplayUnitLockedChange}
      autocompleteProps={autocompleteProps}
    />
  )
}
