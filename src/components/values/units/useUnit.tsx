import {createContext, useContext} from 'react'

import {UnitType} from './UnitProvider'

export type UnitContextValue = {
  valueUnit: UnitType
  setValueUnit: (unit: UnitType) => void
  compatibleUnits: UnitType[]
  convert: (value: number) => number
}

export const unitContext = createContext<UnitContextValue | undefined>({
  valueUnit: '',
  setValueUnit: () => {},
  compatibleUnits: [],
  convert: (value: number) => value,
})

const useUnit = () => {
  return useContext(unitContext)
}

export default useUnit
