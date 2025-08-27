import {createContext, useContext} from 'react'

export type State = 'stopped' | 'starting' | 'running' | 'stopping' | 'error'

type Maintainer = {
  name: string
  email: string
}

export type Tool = {
  name: string
  path_prefix?: string
  with_path?: boolean
  title: string
  icon?: string
  file_extensions?: string[]
  maintainer?: Maintainer[]
  short_description?: string
  description?: string
  state?: State
  version?: string
  image: string
  cmd: string
  image_pull_policy: string
  privileged: boolean
  default_url: string
  mount_path: string
  external_mounts: string[]
}

export type ToolStateData = {
  state?: State
  toolURL: string | null
}

export type NorthToolsContextValue = {
  tools: Record<string, Tool>
  toolStates: Record<string, ToolStateData>
  launchTool: (toolName: string) => Promise<void>
  stopTool: (toolName: string) => Promise<void>
  openTool: (toolName: string) => void
  getTool: (toolName: string) => Tool
}

export const NorthToolsContext = createContext<NorthToolsContextValue | null>(
  null,
)

export function useNorthTools() {
  const context = useContext(NorthToolsContext)
  if (!context) {
    throw new Error('useTools must be used within a ToolsProvider')
  }
  return context
}
