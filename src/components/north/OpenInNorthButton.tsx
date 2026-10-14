import {ButtonGroupProps} from '@mui/material'
import {useMemo} from 'react'

import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import ErrorBoundary from '../misc/ErrorBoundary'
import SplitButton from '../misc/SplitButton'
import {useOpenInNorthDialog} from './useOpenInNorthDialog'
import {useNorthLauncher} from './utils'

interface OpenInNorthButtonProps extends ButtonGroupProps {
  data: DirectoryResponse | FileResponse
  path: string
  projectId: string
}

export default function OpenInNorthButton({
  data,
  path,
  projectId,
  ...buttonGroupProps
}: OpenInNorthButtonProps) {
  const {open: openConfirmDialog, dialog} = useOpenInNorthDialog({
    path,
    projectId,
  })
  const {options, toolStates, handleLaunch} = useNorthLauncher({
    data,
    path,
    projectId,
    openConfirmDialog,
  })

  const buttons = useMemo(() => {
    return options.map((toolName) => {
      const state = toolStates[toolName]?.state
      return {
        children:
          state == 'starting'
            ? `Launching ${toolName} ...`
            : `Open in ${toolName}`,
        onClick: () => handleLaunch(toolName),
      }
    })
  }, [options, toolStates, handleLaunch])

  return (
    <ErrorBoundary>
      <SplitButton
        menuButtonLabel='Choose where to open'
        variant={'outlined' as unknown as 'outlined'}
        color={'primary' as unknown as 'primary'}
        buttons={
          buttons.length > 0
            ? buttons
            : [{children: 'Open in Jupyter', onClick: () => {}}]
        }
        {...buttonGroupProps}
        disabled={options.length === 0 || buttonGroupProps.disabled}
      />
      {dialog}
    </ErrorBoundary>
  )
}
