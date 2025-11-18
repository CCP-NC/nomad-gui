import {
  Button,
  ButtonGroupProps,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'

import ErrorBoundary from '../../components/misc/ErrorBoundary'
import SplitButton from '../../components/misc/SplitButton'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {useNorthTools} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'
import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import projectRoute from './projectRoute'

export default function OpenInNorthButton({
  ...buttonGroupProps
}: ButtonGroupProps) {
  const data = useRouteData<unknown, DirectoryResponse | FileResponse>()
  const {rawFileUrl} = useRoute()
  const {upload_id: projectId} = useRouteData(projectRoute)
  const {data: tools} = useTools()
  const {
    launchTool,
    toolStates,
    openTool,
    stopTool,
    getStatus,
    getToolsByExtensions,
  } = useNorthTools(tools)
  const [dialogToolName, setDialogToolName] = useState('')
  const [dialogMessage, setDialogMessage] = useState('')
  const [showStopOnly, setShowStopOnly] = useState(false)

  const options = useMemo(() => {
    const extensions: string[] = []
    if (data.m_is == 'File') {
      const extension = rawFileUrl.split('.').pop()
      if (extension) {
        extensions.push(extension)
      }
    } else {
      for (const [key, value] of Object.entries(data)) {
        if (
          typeof value === 'object' &&
          key !== 'm_response' &&
          key !== 'm_is'
        ) {
          const match = key.match(/\.([^.]+)$/)
          if (match) extensions.push(match[1])
        }
      }
    }
    return getToolsByExtensions([...new Set(extensions)])
  }, [data, rawFileUrl, getToolsByExtensions])

  const handleClickLaunch = useCallback(
    async (toolName: string) => {
      const {state, uploadid_is_mounted} = await getStatus(toolName, projectId)
      const path = rawFileUrl.replace(/^raw\//, '')
      if (state === 'stopped') {
        const {toolURL} = await launchTool(toolName, projectId)
        openTool(toolName, path, toolURL)
      } else if (uploadid_is_mounted === false) {
        setDialogMessage(
          `The project ${projectId} is not mounted. You need to stop the tool
          before relaunching it. Stopping the tool may cause loss of unsaved
          data.`,
        )
        setShowStopOnly(true)
        setDialogToolName(toolName)
      } else {
        setDialogMessage(
          'The tool is already running. Stopping it will delete any unsaved data.',
        )
        setShowStopOnly(false)
        setDialogToolName(toolName)
      }
    },
    [projectId, rawFileUrl, getStatus, launchTool, openTool],
  )

  const buttons = useMemo(() => {
    return options.map((toolName) => {
      const state = toolStates[toolName]?.state
      return {
        children:
          state == 'starting'
            ? `Launching ${toolName} ...`
            : `Open in ${toolName}`,
        onClick: () => handleClickLaunch(toolName),
      }
    })
  }, [options, toolStates, handleClickLaunch])

  const handleStopAndRetry = async (toolName: string) => {
    await stopTool(toolName)
    setDialogToolName('')
  }

  const handleOpenTool = async (toolName: string) => {
    setDialogToolName('')
    const path = rawFileUrl.replace(/^raw\//, '')
    openTool(toolName, path)
  }

  if (options.length < 1) {
    return
  }

  return (
    <ErrorBoundary>
      <SplitButton
        variant={'outlined' as unknown as 'outlined'}
        color={'primary' as unknown as 'primary'}
        buttons={buttons}
        {...buttonGroupProps}
      />
      <Dialog open={!!dialogToolName} onClose={() => setDialogToolName('')}>
        <DialogTitle>Tool Status</DialogTitle>
        <DialogContent>
          <p>{dialogMessage}</p>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => handleStopAndRetry(dialogToolName)}
            color='error'
            disabled={toolStates[dialogToolName]?.state == 'stopping'}
          >
            {toolStates[dialogToolName]?.state == 'stopping' && (
              <CircularProgress size={24} color='inherit' />
            )}
            {toolStates[dialogToolName]?.state == 'stopping'
              ? `Stopping ${dialogToolName} ...`
              : `Stop ${dialogToolName}`}{' '}
            {}
          </Button>
          {!showStopOnly && (
            <Button
              onClick={() => handleOpenTool(dialogToolName)}
              color='primary'
            >
              Open {dialogToolName}
            </Button>
          )}
          <Button onClick={() => setDialogToolName('')}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </ErrorBoundary>
  )
}
