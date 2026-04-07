import {useContext} from 'react'

import TreeContext from './FilesTreeContext'

const useFilesTree = () => {
  const context = useContext(TreeContext)
  if (!context) {
    throw new Error('useTreeContext must be used within an TreeProvider')
  }
  return context
}

export default useFilesTree
