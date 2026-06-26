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
import {getRawFileUrl} from '../../components/routing/utils'
import {WarningListBox} from '../../components/WarningListBox'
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
const ProjectFilesDeleteDialog = ({
  rowsToDelete,
  uploadId,
  open,
  onCancel,
  onDeleted,
}: Props) => {
  const api = useApi()
  const deleteAction = useDeleteFile(uploadId)
  const {_splat} = useParams({strict: false})
  const rawFileUrl = getRawFileUrl(_splat || '')

  const [deleteProcessStarted, setDeleteProcessStarted] = useState(false)
  const [countOfDeletedFiles, setCountOfDeletedFiles] = useState(0)
  const entriesLabel = rowsToDelete.length > 1 ? 'elements' : 'element'
  const isDeletingFolders =
    rowsToDelete.filter((i) => i.m_is === 'Directory').length > 0

  const handleDelete = async () => {
    setDeleteProcessStarted(true)
    try {
      let elementsToDelete = [...rowsToDelete]
      let project = await api?.get<{data: UploadResponse}>(
        `uploads/${uploadId}`,
      )
      while (elementsToDelete.length > 0) {
        if (project?.data?.process_running) {
          await new Promise((resolve) => setTimeout(resolve, 3000))
        } else {
          const target = elementsToDelete[0]
          // Raw file url can sometimes have a trailing /
          const filePath =
            rawFileUrl === 'raw/'
              ? `${rawFileUrl}${target.name}`
              : `${rawFileUrl}/${target.name}`
          await deleteAction.mutateAsync(filePath)
          elementsToDelete = elementsToDelete.slice(1)
          setCountOfDeletedFiles((prev) => prev + 1)
        }
        project = await api?.get<{data: UploadResponse}>(`uploads/${uploadId}`)
      }
    } finally {
      handleClose()
      onDeleted()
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
