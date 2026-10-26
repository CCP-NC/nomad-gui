import React, {PropsWithChildren, useCallback, useMemo, useState} from 'react'

import useApi from '../api/useApi'
import {encodeURIPath} from '../components/routing/utils'
import config from '../config'
import {getAbsoluteUrl} from '../utils/utils'
import {
  NorthToolsContext,
  ToolStateData,
  enableNewHubApi,
} from './useNorthTools'
import {State, Tool} from './useNorthTools'

// `north_base` is a relative path in the config: make it absolute so that the tool URLs
// can be opened from the right server no matter where the GUI is running.
const northBase = getAbsoluteUrl(
  config.services?.api_host,
  config.services?.api_port,
  config.services?.https,
  config.ui?.north_base,
)

type NorthResponse = {
  tool: string
  username: string
  upload_mount_dir: string
  data: Tool
  upload_id_is_mounted: boolean
}

type NorthServerResponse = {
  state?: State
  upload_ids?: Record<string, unknown>
}

type NorthToolsProviderProps = PropsWithChildren<{
  projectId?: string
  path?: string
}>

export function NorthToolsProvider({children}: NorthToolsProviderProps) {
  const api = useApi()
  const [tools, setTools] = useState<Record<string, Tool>>({})
  const [toolStates, setToolStates] = useState<Record<string, ToolStateData>>(
    {},
  )

  const launch = useCallback(
    (tool: Tool, projectId?: string) => {
      if (enableNewHubApi) {
        return (
          api.post(`north/servers/${tool.name}`) as Promise<NorthServerResponse>
        )
          .then(() => {
            return {
              toolUrl: `${northBase}/user-redirect/${tool.name}`,
              state: 'running' as State,
              uploadid_is_mounted: null,
            }
          })
          .catch(() => {
            return {
              toolUrl: undefined,
              state: 'stopped' as State,
              uploadid_is_mounted: null,
            }
          })
      }
      return (
        api.post(
          `north/${tool.name}${projectId !== undefined ? `?upload_id=${projectId}` : ''}`,
        ) as Promise<NorthResponse>
      )
        .then((response) => {
          let toolUrl = `${northBase}/user/${response.username}/${response.tool}`
          if (tool.with_path && response.upload_mount_dir) {
            if (tool.path_prefix) {
              toolUrl = `${toolUrl}/${tool.path_prefix}`
            }
            toolUrl = `${toolUrl}/${response.upload_mount_dir}`
          }
          return {
            toolUrl,
            state: response.data.state,
            uploadid_is_mounted: response.upload_id_is_mounted,
          }
        })
        .catch(() => {
          return {
            toolUrl: undefined,
            state: 'stopped' as State,
            uploadid_is_mounted: null,
          }
        })
    },
    [api],
  )

  const stop = useCallback(
    (tool: Tool) => {
      const url = enableNewHubApi
        ? `north/servers/${tool.name}`
        : `north/${tool.name}`
      return (api.delete(url) as Promise<NorthResponse>)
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
    async (toolName: string, projectId?: string) => {
      const tool = tools[toolName]
      if (!tool) return {state: 'error' as State}
      updateToolState(toolName, {state: 'starting'})
      const {toolUrl, state} = await launch(tool, projectId)
      updateToolState(toolName, {state, toolURL: toolUrl})
      return {state, toolURL: toolUrl}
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
    async (
      toolName: string,
      path?: string,
      toolUrl?: string,
      projectId?: string,
    ) => {
      const tool = tools[toolName]
      if (enableNewHubApi) {
        let url = `${northBase}/user-redirect/${toolName}`
        if (tool?.with_path && projectId && path) {
          const params = new URLSearchParams()
          params.append('upload_id', projectId)
          params.append('path', path)
          url = `${url}?${params.toString()}`
        }
        window.open(url, toolName)
        return
      }
      // The cached URL is only set when the tool was launched from this page
      // and points to the folder of the project it was launched for. Otherwise
      // ask the API again: for a running tool it only returns the URL parts
      // without restarting it.
      let url =
        toolUrl || (projectId ? undefined : toolStates[toolName]?.toolURL)
      if (!url && tool) {
        url = (await launch(tool, projectId)).toolUrl
      }
      if (path) {
        const match = url?.match(/\/uploads\/.*/)
        if (['jupyter', 'apmtools', 'pyiron'].includes(toolName) && match) {
          url = `${url}?file-browser-path=${match[0]}/${path}`
        } else if (match) {
          url = `${url}/${encodeURIPath(path)}`
        }
      }
      if (url) window.open(url, toolName)
    },
    [toolStates, tools, launch],
  )

  const getStatus = useCallback(
    (toolName: string, projectId?: string) => {
      if (enableNewHubApi) {
        return (
          api.get(`north/servers/${toolName}`) as Promise<NorthServerResponse>
        )
          .then((response) => {
            const uploadIds = response.upload_ids
            const uploadid_is_mounted =
              projectId !== undefined &&
              !!uploadIds &&
              typeof uploadIds === 'object'
                ? projectId in uploadIds
                : false
            return {
              state: response.state,
              uploadid_is_mounted,
            } as ToolStateData
          })
          .catch(() => {
            return {
              state: 'error',
              uploadid_is_mounted: undefined,
            } as ToolStateData
          })
      }
      return (
        api.get(
          `north/${toolName}${projectId !== undefined ? `?upload_id=${projectId}` : ''}`,
        ) as Promise<NorthResponse>
      )
        .then((response) => {
          return {
            state: response.data.state,
            uploadid_is_mounted: response.upload_id_is_mounted,
          } as ToolStateData
        })
        .catch(() => {
          return {
            state: 'error',
            uploadid_is_mounted: undefined,
          } as ToolStateData
        })
    },
    [api],
  )

  const getTool = useCallback((toolName: string) => tools[toolName], [tools])

  const getToolsByExtensions = useCallback(
    (extensions: string[]) => {
      if (!tools || Object.keys(tools).length < 1) {
        return []
      }
      if (extensions.length < 1) {
        return ['jupyter']
      }
      const lowerExts = extensions.map((ext) => ext.toLowerCase())
      let toolNames = Object.keys(tools).filter((key) => {
        const tool = tools[key]
        return (
          tool?.file_extensions &&
          tool.file_extensions.some((ext: string) =>
            lowerExts.includes(ext.toLowerCase()),
          )
        )
      })
      if (!toolNames.includes('jupyter')) {
        toolNames = [...toolNames, 'jupyter']
      }
      return toolNames
    },
    [tools],
  )

  const setNorthTools = useCallback(
    (tools: Record<string, Tool> | undefined) => {
      if (tools) {
        let isChanged = false
        const updatedToolStates = Object.keys(tools).reduce(
          (acc, name) => {
            if (!acc[name]) {
              acc[name] = {
                state: 'stopped',
                toolURL: undefined,
              } as ToolStateData
              isChanged = true
            }
            return acc
          },
          {...toolStates},
        )
        if (isChanged) {
          setToolStates(updatedToolStates)
          setTools(tools)
        }
      }
    },
    [toolStates],
  )

  const value = useMemo(
    () => ({
      tools,
      toolStates,
      launchTool,
      stopTool,
      openTool,
      getTool,
      getToolsByExtensions,
      getStatus,
      setNorthTools,
    }),
    [
      tools,
      toolStates,
      launchTool,
      stopTool,
      openTool,
      getTool,
      getToolsByExtensions,
      getStatus,
      setNorthTools,
    ],
  )

  return (
    <NorthToolsContext.Provider value={value}>
      {children}
    </NorthToolsContext.Provider>
  )
}
