import React, {
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import config from '../config'
import useApi from './useApi'
import {NorthToolsContext, ToolStateData} from './useNorthTools'
import {State, Tool} from './useNorthTools'

const northBase = config.ui.north_base

type NorthResponse = {
  tool: string
  username: string
  upload_mount_dir: string
  data: Tool
  upload_id_is_mounted: boolean
}

type NorthToolsProviderProps = PropsWithChildren<{
  tools: Record<string, Tool>
  uploadId?: string
  path?: string
}>

export function NorthToolsProvider({
  tools,
  uploadId,
  path,
  children,
}: NorthToolsProviderProps) {
  const api = useApi()
  const [toolStates, setToolStates] = useState<Record<string, ToolStateData>>(
    {},
  )

  useEffect(() => {
    setToolStates(
      Object.fromEntries(
        Object.keys(tools).map((name) => [
          name,
          {state: 'stopped', toolURL: null},
        ]),
      ),
    )
  }, [tools])

  const launch = useCallback(
    (tool: Tool) => {
      return (
        api?.post(
          `north/${tool.name}${uploadId !== undefined ? `?upload_id=${uploadId}` : ''}`,
        ) as Promise<NorthResponse>
      )
        .then((response) => {
          let toolUrl = `${northBase}/user/${response.username}/${response.tool}`

          if (tool.with_path && response.upload_mount_dir && path) {
            if (tool.path_prefix) {
              toolUrl = `${toolUrl}/${tool.path_prefix}`
            }
            toolUrl = `${toolUrl}/${response.upload_mount_dir}/${path}`
          }

          return {
            toolUrl,
            state: response.data.state,
            uploadid_is_mounted: response.upload_id_is_mounted,
          }
        })
        .catch(() => {
          return {
            toolUrl: null,
            state: 'stopped' as State,
            uploadid_is_mounted: null,
          }
        })
    },
    [api, uploadId, path],
  )

  const stop = useCallback(
    (tool: Tool) => {
      return (api?.delete(`north/${tool.name}`) as Promise<NorthResponse>)
        .then(() => 'stopped' as State)
        .catch(() => 'error' as State)
    },
    [api],
  )

  const updateToolState = useCallback(
    (toolName: string, data: Partial<ToolStateData>) => {
      setToolStates((prev) => ({
        ...prev,
        [toolName]: {...prev[toolName], ...data},
      }))
    },
    [],
  )

  const launchTool = useCallback(
    async (toolName: string) => {
      const tool = tools[toolName]
      if (!tool) return
      updateToolState(toolName, {state: 'starting'})

      const {toolUrl, state} = await launch(tool)
      updateToolState(toolName, {state, toolURL: toolUrl})
    },
    [tools, updateToolState, launch],
  )

  const stopTool = useCallback(
    async (toolName: string) => {
      const tool = tools[toolName]
      if (!tool) return
      updateToolState(toolName, {state: 'stopping'})

      const updatedState = await stop(tool)
      updateToolState(toolName, {state: updatedState})
    },
    [tools, updateToolState, stop],
  )

  const openTool = useCallback(
    (toolName: string) => {
      const url = toolStates[toolName]?.toolURL
      if (url) window.open(url, toolName)
    },
    [toolStates],
  )

  const getTool = useCallback((toolName: string) => tools[toolName], [tools])

  const value = useMemo(
    () => ({
      tools,
      toolStates,
      launchTool,
      stopTool,
      openTool,
      getTool,
    }),
    [tools, toolStates, launchTool, stopTool, openTool, getTool],
  )

  return (
    <NorthToolsContext.Provider value={value}>
      {children}
    </NorthToolsContext.Provider>
  )
}
