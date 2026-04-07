import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Input,
} from '@mui/material'
import {forwardRef, useEffect, useState} from 'react'

import {useCreateNewFolder} from '../../api/mutations'
import {CreateNewFolderIcon} from '../../components/misc/icons'

type Props = {
  projectId: string
  targetPath: string
  onSuccess?: () => void
  disabled?: boolean
}
const ProjectFilesCreateNewFolder = forwardRef<HTMLButtonElement, Props>(
  function ProjectFilesCreateNewFolder(
    {projectId, targetPath, onSuccess, ...props}: Props,
    ref,
  ) {
    const [isOpen, setIsOpen] = useState(false)
    const [inputValue, setInputValue] = useState('')
    const {mutate, isPending} = useCreateNewFolder(projectId)
    const createActionDisabled = inputValue.trim() === '' || isPending
    const handleCreateFolder = () => {
      mutate(
        {targetPath, folderName: inputValue},
        {
          onSuccess: () => {
            onSuccess?.()
            setIsOpen(false)
          },
        },
      )
    }
    useEffect(() => {
      if (!isOpen) {
        setInputValue('')
      }
    }, [isOpen])
    return (
      <>
        <Button
          variant='outlined'
          onClick={() => setIsOpen(true)}
          {...props}
          ref={ref}
        >
          <CreateNewFolderIcon />
        </Button>
        <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
          <DialogTitle>Create new folder</DialogTitle>
          <DialogContent sx={{paddingX: 4, paddingBottom: 1}}>
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !createActionDisabled) {
                  handleCreateFolder()
                }
              }}
              fullWidth
              sx={{marginBottom: 1, minWidth: '350px'}}
              autoFocus
              placeholder='Folder Name'
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button
              onClick={handleCreateFolder}
              disabled={createActionDisabled}
            >
              Create Folder
            </Button>
          </DialogActions>
        </Dialog>
      </>
    )
  },
)

export default ProjectFilesCreateNewFolder
