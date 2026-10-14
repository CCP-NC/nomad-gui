import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from '@mui/material'
import {FormEvent, MouseEvent, useCallback, useEffect, useState} from 'react'
import {useDropzone} from 'react-dropzone'

import {AddIcon, ClearIcon, FileIcon} from '../../components/misc/icons'
import CollaboratorSelector, {
  SelectedCollaborator,
  SelectedGroup,
} from '../../components/projectSettings/CollaboratorSelector'
import DropZone from '../../components/upload/DropZone'

export type {SelectedCollaborator, SelectedGroup}
export type CreateProjectData = {
  projectName: string
  description: string
  files: File[]
  collaborators: SelectedCollaborator[]
  groups: SelectedGroup[]
}

type Props = {
  open: boolean
  isProcessing: boolean
  isPending: boolean
  onClose: () => void
  onSubmit: (data: CreateProjectData) => void
}

export default function CreateProjectDialog({
  open,
  isProcessing,
  isPending,
  onClose,
  onSubmit,
}: Props) {
  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [selectedCollaborators, setSelectedCollaborators] = useState<
    SelectedCollaborator[]
  >([])
  const [selectedGroups, setSelectedGroups] = useState<SelectedGroup[]>([])

  useEffect(() => {
    if (!open) return
    setProjectName('')
    setDescription('')
    setSelectedFiles([])
    setSelectedCollaborators([])
    setSelectedGroups([])
  }, [open])

  const handleDrop = useCallback(
    (files: File[]) =>
      setSelectedFiles((current) => {
        const combined = [...current, ...files]
        return combined.filter(
          (file, index) =>
            combined.findIndex(
              (candidate) =>
                candidate.name === file.name &&
                candidate.size === file.size &&
                candidate.lastModified === file.lastModified &&
                candidate.type === file.type,
            ) === index,
        )
      }),
    [],
  )
  const {
    getRootProps,
    getInputProps,
    isDragActive,
    open: openFilePicker,
  } = useDropzone({onDrop: handleDrop, noClick: true, noKeyboard: true})
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit({
      projectName,
      description,
      files: selectedFiles,
      collaborators: selectedCollaborators,
      groups: selectedGroups,
    })
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby='create-project-dialog-title'
      maxWidth='sm'
      fullWidth
    >
      <form
        onSubmit={handleSubmit}
        style={{height: '100%', display: 'flex', flexDirection: 'column'}}
      >
        <DialogTitle id='create-project-dialog-title'>New Project</DialogTitle>
        <DialogContent sx={{flex: 1, minHeight: 0}}>
          <DialogContentText>
            Add project name, attach files, and invite collaborators
          </DialogContentText>
          <TextField
            autoFocus
            required
            fullWidth
            margin='dense'
            label='Project name'
            value={projectName}
            placeholder='Enter project name'
            onChange={(event) => setProjectName(event.target.value)}
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            margin='dense'
            label='Description'
            value={description}
            placeholder='Enter project description'
            onChange={(event) => setDescription(event.target.value)}
          />
          <DropZone
            rootProps={getRootProps()}
            inputProps={{...getInputProps(), 'aria-label': 'Project files'}}
            isDragActive={isDragActive}
            activeLabel='Drag and drop files here'
            sx={{
              mt: 1,
              p: 2,
              height: 180,
              boxSizing: 'border-box',
              border: '1px dashed',
              borderColor: 'divider',
              borderRadius: 1,
              backgroundColor: 'action.hover',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Typography
                variant='subtitle1'
                color='text.secondary'
              >{`Drag and drop files here \u00B7 ${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''} selected${selectedFiles.length > 0 ? ` \u00B7 ${formatFileSize(selectedFiles.reduce((total, file) => total + file.size, 0))}` : ''}`}</Typography>
              <Button
                type='button'
                startIcon={<AddIcon />}
                onClick={openFilePicker}
              >
                Add files
              </Button>
            </Box>
            {selectedFiles.length > 0 && (
              <Box
                sx={{
                  mt: 1,
                  display: 'grid',
                  gap: 0,
                  alignContent: 'start',
                  height: 100,
                  maxHeight: 100,
                  overflowY: 'auto',
                }}
              >
                {selectedFiles.map((file, index) => (
                  <Box
                    key={`${file.name}-${index}`}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      px: 1,
                      py: 0.25,
                      '&:hover': {
                        backgroundColor: 'action.hover',
                      },
                    }}
                  >
                    <FileIcon fontSize='small' color='action' />
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {file.name}
                    </Typography>
                    <IconButton
                      type='button'
                      color='inherit'
                      size='small'
                      aria-label={`Remove ${file.name}`}
                      onClick={(event: MouseEvent<HTMLButtonElement>) => {
                        event.stopPropagation()
                        setSelectedFiles((current) =>
                          current.filter((_, fileIndex) => fileIndex !== index),
                        )
                      }}
                      sx={{minWidth: 0, p: 0.5}}
                    >
                      <ClearIcon fontSize='small' />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            )}
          </DropZone>

          <Box
            sx={{
              mt: 1,
              p: 1,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <CollaboratorSelector
              users={selectedCollaborators}
              groups={selectedGroups}
              onUsersChanged={setSelectedCollaborators}
              onGroupsChanged={setSelectedGroups}
              compactTable
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type='submit'
            variant='contained'
            disabled={isProcessing || isPending}
          >
            {isProcessing ? 'Processing' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = -1
  do {
    size /= 1024
    unitIndex += 1
  } while (size >= 1024 && unitIndex < units.length - 1)
  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[unitIndex]}`
}
