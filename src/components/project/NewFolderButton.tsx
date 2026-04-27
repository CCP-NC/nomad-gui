import {Button, ButtonProps} from '@mui/material'
import {forwardRef} from 'react'

import {CreateNewFolderIcon} from '../misc/icons'
import {useNewFolderDialog} from './useNewFolderDialog'

interface NewFolderButtonProps extends ButtonProps {
  projectId: string
  targetPath: string
  onSuccess?: () => void
}

const NewFolderButton = forwardRef<HTMLButtonElement, NewFolderButtonProps>(
  function ProjectFilesCreateNewFolder(
    {projectId, targetPath, onSuccess, ...buttonProps}: NewFolderButtonProps,
    ref,
  ) {
    const {open, dialog} = useNewFolderDialog({
      projectId,
      targetPath,
      onSuccess,
    })
    return (
      <>
        <Button variant='outlined' onClick={open} {...buttonProps} ref={ref}>
          <CreateNewFolderIcon />
        </Button>
        {dialog}
      </>
    )
  },
)

export default NewFolderButton
