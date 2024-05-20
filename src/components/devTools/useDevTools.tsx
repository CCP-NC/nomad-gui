import React, {ReactNode} from 'react'

export type DevToolsContextValue = {
  registerTool: (toolKey: string, content: ReactNode) => void
  unregisterTool: (toolKey: string) => void
  handleOpenClose: () => void
  open: boolean
}

export const devToolsContext = React.createContext<DevToolsContextValue>({
  registerTool: () => {},
  unregisterTool: () => {},
  handleOpenClose: () => {},
  open: false,
})

export default function useDevTools() {
  return React.useContext(devToolsContext)
}
