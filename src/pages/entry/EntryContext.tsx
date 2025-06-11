import {createContext, useContext} from 'react'

import {EntryMetadataResponse} from '../../models/graphResponseModels'

export type EntryContextProps = {
  index: EntryMetadataResponse
}

export const entryContext = createContext<EntryContextProps>(
  {} as EntryContextProps,
)

export default function useEntry(): EntryContextProps {
  return useContext(entryContext)
}
