import React, {ReactNode} from 'react'

import {JSONObject, JSONValue} from '../../utils/types'

export type DevToolsDataContextValue = {
  tabs: Map<string, ReactNode>
  apiCalls: JSONObject[]
}

export const devToolsDataContext =
  React.createContext<DevToolsDataContextValue>({
    tabs: new Map(),
    apiCalls: [],
  })

export type DevToolsContextValue = {
  registerTab: (toolKey: string, content: ReactNode) => void
  unregisterTab: (toolKey: string) => void
  handleApiCall: (
    label: string,
    request: JSONValue,
    response: JSONValue,
  ) => void
  handleOpenClose: () => void
  open: boolean
}

export const devToolsContext = React.createContext<DevToolsContextValue>({
  registerTab: () => {},
  unregisterTab: () => {},
  handleApiCall: () => {},
  handleOpenClose: () => {},
  open: false,
})

export function useDevToolsData() {
  return React.useContext(devToolsDataContext)
}

export default function useDevTools() {
  return React.useContext(devToolsContext)
}
