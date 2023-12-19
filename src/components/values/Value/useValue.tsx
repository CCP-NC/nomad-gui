import {createContext, useContext} from 'react'

import {ValueType} from '../utils'

export type ValueContextValue = {
  value?: ValueType
}

export const valueContext = createContext<ValueContextValue | undefined>(
  undefined,
)

const useValue = () => {
  const context = useContext(valueContext)
  if (context === undefined) {
    throw new Error('useValue should be used within a Value component.')
  }
  return context
}

export default useValue
