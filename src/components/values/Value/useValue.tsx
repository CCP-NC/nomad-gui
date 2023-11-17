import {useContext} from 'react'

import {ValueContext} from './Value'

const useValue = () => {
  const context = useContext(ValueContext)
  if (context === undefined) {
    throw new Error('useValue should be used within a Value component.')
  }
  return context
}

export default useValue
