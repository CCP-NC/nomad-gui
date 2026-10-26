import {createContext, useContext, useEffect} from 'react'

import config from '../config'

export const enableNewHubApi = config.north?.enable_new_hub_api ?? false

export type State = 'stopped' | 'starting' | 'running' | 'stopping' | 'error'

type Maintainer = {
  name: string
  email: string
}

export type Tool = {
  display_name?: string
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
  toolURL?: string
  uploadid_is_mounted?: boolean
}

export type NorthToolsContextValue = {
  tools: Record<string, Tool>
  toolStates: Record<string, ToolStateData>
  launchTool: (toolName: string, projectId?: string) => Promise<ToolStateData>
  stopTool: (toolName: string) => Promise<void>
  openTool: (
    toolName: string,
    path?: string,
    toolUrl?: string,
    projectId?: string,
  ) => Promise<void>
  getTool: (toolName: string) => Tool
  getToolsByExtensions: (extensions: string[]) => string[]
  getStatus: (toolName: string, projectId?: string) => Promise<ToolStateData>
  setNorthTools: (tools: Record<string, Tool> | undefined) => void
}

export const NorthToolsContext = createContext<NorthToolsContextValue | null>(
  null,
)

export function useNorthTools(
  northTools?: Record<string, Tool>,
): Omit<NorthToolsContextValue, 'setNorthTools'> {
  const context = useContext(NorthToolsContext)

  if (!context) {
    throw new Error('useTools must be used within a ToolsProvider')
  }

  const {setNorthTools, ...others} = context
  const {tools} = others

  useEffect(() => {
    if (!northTools) return

    const currentTools = Object.keys(tools || {})
    const needsUpdate = Object.keys(northTools).some(
      (key) => !currentTools.includes(key),
    )

    if (needsUpdate) {
      setNorthTools(northTools)
    }
  }, [northTools, tools, setNorthTools])

  return others
}
