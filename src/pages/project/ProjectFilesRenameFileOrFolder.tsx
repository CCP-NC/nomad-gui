import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useState} from 'react'

import {useRenameFileOrFolder} from '../../api/mutations'
import {useProjectAutoReprocess} from '../../components/project/useProjectAutoReprocess'
import {getRowPath, validateFilePath} from '../../utils/filePaths'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'
import ProjectFilesEntryActionPreview from './ProjectFilesEntryActionPreview'

type UploadFileRow = DirectoryResponseWithName & FileResponseWithName
type Props = {
  rowToRename: UploadFileRow
  onCancel: () => void
  onClose: () => void
  uploadId: string
}
const ProjectFilesRenameFileOrFolder = ({
  rowToRename,
  onCancel,
  onClose,
  uploadId,
}: Props) => {
  const [inputValue, setInputValue] = useState<string>(rowToRename.name)
  const [autoReprocessEnabled] = useProjectAutoReprocess()
  const renameFileMutation = useRenameFileOrFolder(uploadId)
  const {value: trimmedFileName, error: fileNameError} =
    validateFilePath(inputValue)
  const isFolder = rowToRename.m_is === 'Directory'
  const entityLabel = isFolder ? 'Folder' : 'File'
  // Directory rows don't carry a `path` (see `getRowPath`), so it has to be
  // reconstructed from the folder currently being browsed.
  const {_splat} = useParams({strict: false})
  const filePath = getRowPath(rowToRename, _splat || '')
  const isRenameDisabled =
    !!fileNameError || trimmedFileName === rowToRename.name

  const handleRename = () => {
    renameFileMutation.mutate({
      oldName: rowToRename.name,
      newName: trimmedFileName,
      triggerProcessing: autoReprocessEnabled,
      isFolder,
      afterSuccess: onClose,
      path: filePath,
    })
  }

  return (
    <>
      <Dialog open onClose={onClose}>
        <DialogTitle>Rename {entityLabel.toLowerCase()}</DialogTitle>
        <DialogContent sx={{paddingX: 4, paddingBottom: 1}}>
          <TextField
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isRenameDisabled) {
                handleRename()
              }
            }}
            fullWidth
            error={!!fileNameError}
            helperText={fileNameError || undefined}
            sx={{marginBottom: 1, minWidth: '450px'}}
            autoFocus
          />
          <ProjectFilesEntryActionPreview
            title='Entry being renamed'
            tooltip='Renaming changes the entry id'
            rows={[rowToRename]}
            mode='show-entries'
          />
          <ProjectFilesEntryActionPreview
            title='Entries referencing the data'
            tooltip='Renaming an entry mainfile will change the entry identifier. These are the entries that contain references to the entry you are about to rename.'
            rows={[rowToRename]}
            mode='show-references'
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            color='error'
            onClick={handleRename}
            disabled={isRenameDisabled}
          >
            Rename {entityLabel}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ProjectFilesRenameFileOrFolder
