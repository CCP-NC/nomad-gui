import {useContext} from 'react'

import {ReorderableListContext} from './ReorderableListContext'

export function useReorderableListContext() {
  return useContext(ReorderableListContext)
}
