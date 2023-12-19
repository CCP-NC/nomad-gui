import {createContext, useContext} from 'react'

import {ValueContextValue} from '../Value/useValue'
import {ValueType} from '../utils'

type FieldContextValue = {
  editable?: boolean
  fullWidth?: boolean
  onChange?: (value?: ValueType) => void
} & ValueContextValue

export const fieldContext = createContext<FieldContextValue | undefined>(
  undefined,
)

const useField = () => {
  return useContext(fieldContext) || {}
}

export default useField
