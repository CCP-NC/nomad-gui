import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from '@mui/material'
import {useState} from 'react'

import {useDeleteProject} from '../../api/mutations'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {UploadResponse} from '../../models/graphResponseModels'

type Props = {
  open: boolean
  onDeleted: () => void
  rowsToDelete: UploadResponse[]
  setRowsToDelete: (rows: UploadResponse[]) => void
}
type BrokenEntry = {
  mainfile: string
  upload_id: string
  upload_name: string
  main_author: {
    user_id: string
    name: string
  }
}
export interface Pagination {
  page_size: number
  order_by: string
  order: string
  total: number
}
export interface ReferencesResponse {
  owner: string
  query: unknown
  pagination: Pagination
  required: unknown
  data: BrokenEntry[]
}
const DeleteMultipleProjectsDialog = ({
  rowsToDelete,
  setRowsToDelete,
  open,
  onDeleted,
}: Props) => {
  const deleteAction = useDeleteProject()
  const {showSnackbar} = useSnackbar()
  const [deleteProcessStarted, setDeleteProcessStarted] = useState(false)
  const [countOfDeletedFiles, setCountOfDeletedFiles] = useState(0)
  const label = rowsToDelete.length > 1 ? 'projects' : 'project'

  const handleDelete = async () => {
    setDeleteProcessStarted(true)
    let successfullyDeleted = 0
    let elementsToDelete = [...rowsToDelete]
    while (elementsToDelete.length > 0) {
      const target = elementsToDelete[0]
      try {
        await deleteAction.mutateAsync({
          projectId: target.upload_id as string,
        })
        successfullyDeleted += 1
      } catch {
        // Without the catch the flow does not work
      } finally {
        elementsToDelete = elementsToDelete.slice(1)
        setCountOfDeletedFiles((prev) => prev + 1)
      }
    }
    if (successfullyDeleted > 0) {
      showSnackbar(`${successfullyDeleted} ${label} successfully deleted`, {
        variant: 'success',
      })
    }
    handleClose()
    onDeleted()
  }

  const handleClose = () => {
    setRowsToDelete([])
    setDeleteProcessStarted(false)
    setCountOfDeletedFiles(0)
  }

  return (
    <>
      {open && (
        <>
          <Dialog open onClose={handleClose} fullWidth>
            <DialogTitle>Please confirm deleting {label}</DialogTitle>
            <DialogContent>
              <DialogContentText marginBottom={2}>
                You have selected {rowsToDelete.length} {label}. Are you sure
                you want to delete the selected {label}?
              </DialogContentText>
              <Alert severity='warning' sx={{marginBottom: 2}}>
                This action can not be undone
              </Alert>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={handleClose}
                data-testid='cancel-delete-elements-button'
              >
                Cancel
              </Button>
              <Button
                color='error'
                onClick={handleDelete}
                data-testid='delete-elements-button'
              >
                Delete anyway {rowsToDelete.length} {label}
              </Button>
            </DialogActions>
          </Dialog>
          <Dialog open={deleteProcessStarted}>
            <DialogTitle>Deleting {rowsToDelete.length} elements</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Please <b>DO NOT</b> close this window
              </DialogContentText>
              <Stack alignItems={'center'} marginTop={2}>
                <CircularProgress />
                <DialogContentText>
                  {countOfDeletedFiles} of {rowsToDelete.length} elements
                  deleted
                </DialogContentText>
              </Stack>
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  )
}

export default DeleteMultipleProjectsDialog
