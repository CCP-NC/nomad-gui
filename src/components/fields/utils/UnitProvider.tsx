import {PropsWithChildren, useCallback, useMemo, useState} from 'react'

import {SxProps} from '../../../utils/types'
import {unitContext} from './useUnit'

export type UnitType = string

const unitList = [
  {label: 'km', factor: Math.pow(10, 3)},
  {label: 'm', factor: Math.pow(10, 0)},
  {label: 'cm', factor: Math.pow(10, -2)},
  {label: 'mm', factor: Math.pow(10, -3)},
  {label: 'um', factor: Math.pow(10, -6)},
  {label: 'nm', factor: Math.pow(10, -9)},
]

function getConversionUnitList(unit: string) {
  if (unitList.map((unit) => unit.label).includes(unit)) {
    return unitList.map((unit) => unit.label)
  }
  throw new Error(`Could not find the system unit for unit: ${unit}`)
}

function convertUnits(value: number, fromUnit: string, toUnit: string) {
  const units = unitList.map((unit) => unit.label)
  const factors = unitList.map((unit) => unit.factor)

  if (!units.includes(fromUnit) || !units.includes(toUnit)) {
    throw new Error(
      "Invalid units. Please use 'km', 'm', 'cm', 'mm', 'um', or 'nm'.",
    )
  }

  if (fromUnit === toUnit) {
    return value
  }

  const fromIndex = units.indexOf(fromUnit)
  const toIndex = units.indexOf(toUnit)

  const conversionFactor = factors[fromIndex] / factors[toIndex]

  return value * conversionFactor
}

export type UnitProps = {
  /**
   * The unit to show
   */
  valueUnit?: UnitType
  /**
   * The unit of the data
   */
  unit?: UnitType
  /**
   * Fires when the unit is changed
   */
  onUnitChanged?: (unit: UnitType) => void
}

export const UnitProvider = function UnitProvider(
  props: PropsWithChildren<UnitProps> & SxProps,
) {
  const {unit, valueUnit, onUnitChanged, children} = props
  const [shownUnit, setShownUnit] = useState(valueUnit || unit)

  const changeShownUnit = useCallback(
    (unit: UnitType) => {
      setShownUnit(unit)
      if (onUnitChanged) {
        onUnitChanged(unit)
      }
    },
    [onUnitChanged],
  )

  const values = useMemo(() => {
    return {
      valueUnit: shownUnit || '',
      setValueUnit: (unit: UnitType) => {
        changeShownUnit(unit)
      },
      compatibleUnits: unit ? getConversionUnitList(unit) : [],
      convert:
        unit && shownUnit
          ? (value: number) => convertUnits(value, unit, shownUnit)
          : (value: number) => value,
    }
  }, [unit, shownUnit, changeShownUnit])

  return <unitContext.Provider value={values}>{children}</unitContext.Provider>
}

export default UnitProvider
