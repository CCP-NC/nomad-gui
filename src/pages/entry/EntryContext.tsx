import {createContext, useContext} from 'react'

import {MSectionRequest} from '../../models/graphRequestModels'
import {Layout} from '../../models/layoutModels'
import {EntryMetadataResponse} from '../../models/graphResponseModels'

export type EntryContextProps = {
  index: EntryMetadataResponse
  layout: Layout
  matchingLayouts: Layout[]
  setLayout: (layoutId: string) => void
  defaultLayoutId?: string
  defaultArchiveRequest?: MSectionRequest
  preview: boolean
}

export const entryContext = createContext<EntryContextProps>(
  {} as EntryContextProps,
)

export default function useEntry(): EntryContextProps {
  return useContext(entryContext)
}
