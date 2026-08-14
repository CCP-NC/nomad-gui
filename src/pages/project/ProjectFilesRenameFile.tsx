import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material'
import {useState} from 'react'

import {useRenameFile} from '../../api/mutations'
import {useProjectAutoReprocess} from '../../components/project/useProjectAutoReprocess'
import {validateFilePath} from '../../utils/filePaths'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'
import ProjectFilesEntryActionPreview from './ProjectFilesEntryActionPreview'

type UploadFileRow = DirectoryResponseWithName & FileResponseWithName
type Props = {
  rowToRename: UploadFileRow
  onCancel: () => void
  onClose: () => void
  uploadId: string
}
const ProjectFilesRenameFile = ({
  rowToRename,
  onCancel,
  onClose,
  uploadId,
}: Props) => {
  const [inputValue, setInputValue] = useState<string>(rowToRename.name)
  const [autoReprocessEnabled] = useProjectAutoReprocess()
  const renameFileMutation = useRenameFile(uploadId)
  const {value: trimmedFileName, error: fileNameError} =
    validateFilePath(inputValue)

  const handleRename = () => {
    renameFileMutation.mutate({
      fileName: rowToRename.name,
      newFileName: trimmedFileName,
      triggerProcessing: autoReprocessEnabled,
      afterSuccess: onClose,
      filePath: rowToRename.path as string,
    })
  }

  return (
    <>
      <Dialog open onClose={onClose}>
        <DialogTitle>Rename file</DialogTitle>
        <DialogContent sx={{paddingX: 4, paddingBottom: 1}}>
          <TextField
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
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
            disabled={!!fileNameError || trimmedFileName === rowToRename.name}
          >
            Rename File
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ProjectFilesRenameFile
