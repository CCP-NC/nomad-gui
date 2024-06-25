import {PropsWithChildren, useCallback} from 'react'

import {SxProps} from '../../../utils/types'
import {assert} from '../../../utils/utils'
import VisibleOnHover from '../../VisibleOnHover'
import * as units from '../../units/units'
import useControlledProps from '../utils/useControlledProps'
import ContainerControl from './ContainerControl'
import ContainerProps, {DynamicContainerProps} from './ContainerProps'

export type ValueProps<Value = unknown> = ContainerProps<Value, Value> &
  PropsWithChildren &
  SxProps

export type DynamicValueProps = Pick<
  ValueProps,
  keyof DynamicContainerProps | 'sx'
>

/**
 * A container that can edit or display a single primitive value.
 */
export default function Value<Value = unknown>({
  children,
  sx = {},
  ...props
}: ValueProps<Value>) {
  const {
    renderValue,
    helperText,
    label,
    adornments,
    focused,
    onDisplayUnitChange,
    ...primitiveProps
  } = useControlledProps(props)

  const {value, onChange, unit, displayUnit, displayUnitLocked} = primitiveProps

  const handleDisplayUnitChange = useCallback(
    (changedDisplayUnit: string) => {
      assert(unit !== undefined, 'unit must be a unit')
      assert(displayUnit !== undefined, 'displayUnit must be defined')
      if (!displayUnitLocked) {
        onChange?.(
          units
            .unit(
              units
                .unit(value as number, unit)
                .to(displayUnit)
                .toNumber(),
              changedDisplayUnit,
            )
            .to(unit)
            .toNumber() as Value,
        )
      }
      onDisplayUnitChange?.(changedDisplayUnit)
    },
    [
      displayUnitLocked,
      value,
      onChange,
      unit,
      displayUnit,
      onDisplayUnitChange,
    ],
  )

  return (
    <VisibleOnHover container>
      <ContainerControl
        sx={sx}
        helperText={helperText}
        label={label}
        adornments={adornments}
        focused={focused}
        onDisplayUnitChange={handleDisplayUnitChange}
        {...primitiveProps}
      >
        {renderValue?.(primitiveProps)}
        {children}
      </ContainerControl>
    </VisibleOnHover>
  )
}
