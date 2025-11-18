import {createContext, useContext} from 'react'

import {Layout} from '../../hooks/useLayout'
import {EntryMetadataResponse} from '../../models/graphResponseModels'

export type EntryContextProps = {
  index: EntryMetadataResponse
  layout: Layout
  matchingLayouts: Layout[]
  setLayout: (layoutId: string) => void
  layouts: Layout[]
  preview: boolean
}

export const entryContext = createContext<EntryContextProps>(
  {} as EntryContextProps,
)

export default function useEntry(): EntryContextProps {
  return useContext(entryContext)
}
