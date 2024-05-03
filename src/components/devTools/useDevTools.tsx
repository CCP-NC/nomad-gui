import React, {ReactNode} from 'react'

export type DevToolsContextValue = {
  registerTab: (value: string, content: ReactNode) => void
  unregisterTab: (value: string) => void
}

export const devToolsContext = React.createContext<DevToolsContextValue>({
  registerTab: () => {},
  unregisterTab: () => {},
})

export default function useDevTools() {
  return React.useContext(devToolsContext)
}
