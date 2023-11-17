import {useContext} from 'react'

import {FieldContext} from './Field'

const useField = () => {
  return useContext(FieldContext) || {}
}

export default useField
