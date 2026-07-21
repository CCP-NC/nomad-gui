import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useState} from 'react'

import {useDeleteFile} from '../../api/mutations'
import useApi from '../../api/useApi'
import {WarningListBox} from '../../components/WarningListBox'
import {useProjectAutoReprocess} from '../../components/project/useProjectAutoReprocess'
import {getRawFileUrl} from '../../components/routing/utils'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {UploadResponse} from '../../models/graphResponseModels'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'
import ProjectFilesEntryActionPreview from './ProjectFilesEntryActionPreview'

export type ProjectFileRow = DirectoryResponseWithName & FileResponseWithName
type Props = {
  open: boolean
  onCancel: () => void
  onDeleted: () => void
  rowsToDelete: ProjectFileRow[]
  uploadId: string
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

const DELETE_RETRY_DELAY_MS = 1000
const DELETE_MAX_RETRIES = 30

function isUploadBusyError(error: unknown) {
  const err = error as {
    response?: {data?: {detail?: string}}
    detail?: string
    message?: string
  }
  const detail =
    err?.response?.data?.detail || err?.detail || err?.message || ''
  return /blocked by another process|currently being processed|operation not allowed/i.test(
    detail,
  )
}

const ProjectFilesDeleteDialog = ({
  rowsToDelete,
  uploadId,
  open,
  onCancel,
  onDeleted,
}: Props) => {
  const api = useApi()
  const deleteAction = useDeleteFile(uploadId)
  const {showError} = useSnackbar()
  const {_splat} = useParams({strict: false})
  const rawFileUrl = getRawFileUrl(_splat || '')
  const [autoReprocessEnabled] = useProjectAutoReprocess()

  const [deleteProcessStarted, setDeleteProcessStarted] = useState(false)
  const [countOfDeletedFiles, setCountOfDeletedFiles] = useState(0)
  const entriesLabel = rowsToDelete.length > 1 ? 'elements' : 'element'
  const isDeletingFolders =
    rowsToDelete.filter((i) => i.m_is === 'Directory').length > 0

  const handleDelete = async () => {
    setDeleteProcessStarted(true)
    let deletionCompleted = false
    try {
      const project = await api?.get<{data: UploadResponse}>(
        `uploads/${uploadId}`,
      )
      if (project?.data?.process_running) {
        await new Promise((resolve) => setTimeout(resolve, 3000))
      }

      for (let index = 0; index < rowsToDelete.length; index++) {
        const target = rowsToDelete[index]
        // Raw file url can sometimes have a trailing /
        const filePath =
          rawFileUrl === 'raw/'
            ? `${rawFileUrl}${target.name}`
            : `${rawFileUrl}/${target.name}`
        let retries = 0
        // Backend can briefly lock the upload between delete operations.
        while (true) {
          try {
            await deleteAction.mutateAsync({
              filePath,
              triggerProcessing:
                autoReprocessEnabled && index === rowsToDelete.length - 1,
            })
            break
          } catch (error) {
            if (!isUploadBusyError(error) || retries >= DELETE_MAX_RETRIES) {
              throw error
            }
            retries += 1
            await new Promise((resolve) =>
              setTimeout(resolve, DELETE_RETRY_DELAY_MS),
            )
          }
        }
        setCountOfDeletedFiles((prev) => prev + 1)
      }
      deletionCompleted = true
    } catch (error) {
      showError(error)
    } finally {
      handleClose()
      if (deletionCompleted) {
        onDeleted()
      }
    }
  }
  const handleClose = () => {
    onCancel()
    setDeleteProcessStarted(false)
    setCountOfDeletedFiles(0)
  }

  return (
    <>
      {open && (
        <>
          <Dialog open onClose={handleClose} fullWidth>
            <DialogTitle>Please confirm deleting {entriesLabel}</DialogTitle>
            <DialogContent>
              <DialogContentText marginBottom={2}>
                You have selected {rowsToDelete.length} {entriesLabel}. Are you
                sure you want to delete the selected {entriesLabel}?
              </DialogContentText>
              {isDeletingFolders && (
                <WarningListBox
                  texts={[
                    'The selected folder(s) may contain entries referenced by other projects. Because the system cannot determine cross-project dependencies inside folders, any broken or affected entries won’t appear in the list below. Proceed with caution.',
                  ]}
                />
              )}
              <ProjectFilesEntryActionPreview
                title='Entries being deleted'
                tooltip='List of the entries contained in the files that were selected for deletion. Note that the list may not be exhaustive as not all entries contained recursively in the subfolders are detected'
                rows={rowsToDelete}
                mode='show-entries'
              />
              <ProjectFilesEntryActionPreview
                title='Entries referencing the data'
                tooltip='List of entries that contain references to the data you are about to delete. Note that the list may not be exhaustive as not all entries contained recursively in the subfolders are detected.'
                rows={rowsToDelete}
                mode='show-references'
              />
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
                Delete {rowsToDelete.length} {entriesLabel} anyway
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

export default ProjectFilesDeleteDialog
