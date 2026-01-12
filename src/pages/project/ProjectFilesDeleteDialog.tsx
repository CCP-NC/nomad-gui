import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Tooltip,
} from '@mui/material'
import {useParams} from '@tanstack/react-router'
import {useMemo, useState} from 'react'

import {useDeleteFile} from '../../api/mutations'
import useApi from '../../api/useApi'
import {HelpIcon} from '../../components/misc/icons'
import {getRawFileUrl} from '../../components/routing/utils'
import ControlledDataTable from '../../components/table/ControlledDataTable'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import useEntryReferences from '../../hooks/useEntryReferences'
import {UploadResponse} from '../../models/graphResponseModels'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'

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
  const entriesToDelete = useMemo(
    () => rowsToDelete.filter((i) => Boolean(i.entry)),
    [rowsToDelete],
  )
  const entryIds = useMemo(
    () => entriesToDelete.map((i) => i.entry?.entry_id as string),
    [entriesToDelete],
  )

  const brokenEntries = useEntryReferences(entryIds)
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
                <Alert severity='warning' sx={{marginBottom: 2}}>
                  The selected folder(s) may contain entries referenced by other
                  projects. Because the system cannot determine cross-project
                  dependencies inside folders, any broken or affected entries
                  won’t appear in the list below. Proceed with caution.
                </Alert>
              )}
              {entriesToDelete.length > 0 && (
                <DialogContentText>
                  <Box marginBottom={1} display='flex' gap={1}>
                    Entries being deleted{' '}
                    <Tooltip title='List of the entries contained in the files that were selected for deletion. Note that the list may not be exhaustive as not all entries contained recursively in the subfolders are detected'>
                      <HelpIcon />
                    </Tooltip>
                  </Box>
                  <ControlledDataTable
                    paginationType='none'
                    data={entriesToDelete}
                    toolbarCustomActions={() => null}
                    columns={[
                      {
                        header: 'Main File',
                        accessorKey: 'path',
                        enableSorting: false,
                      },
                      {
                        header: 'Upload ID',
                        accessorKey: 'entry.upload_id',
                        grow: true,
                        enableSorting: false,
                        Cell: (props) => (
                          <Box
                            sx={{display: 'flex', gap: 1, alignItems: 'center'}}
                          >
                            <Tooltip title='The persistent and globally unique identifier for the project of the entry'>
                              <a
                                href={`/projects/${props.cell.getValue() as string}`}
                                target='_blank'
                                rel='noreferrer'
                              >
                                {props.cell.getValue() as string}
                              </a>
                            </Tooltip>
                            <CopyToClipboard value={props.cell.getValue()} />
                          </Box>
                        ),
                      },
                    ]}
                    pagination={{
                      page: 0,
                      page_size: 5,
                      total: 1,
                      order: 'asc',
                      order_by: 'name',
                    }}
                  />
                </DialogContentText>
              )}
              {brokenEntries.length > 0 && (
                <DialogContentText marginTop={2}>
                  <Box
                    marginBottom={1}
                    display='flex'
                    alignItems='center'
                    gap={1}
                  >
                    Entries referencing the data{' '}
                    <Tooltip title='List of entries that contain references to the data you are about to delete. Note that the list may not be exhaustive as not all entries contained recursively in the subfolders are detected.'>
                      <HelpIcon />
                    </Tooltip>
                  </Box>
                  <ControlledDataTable
                    paginationType='none'
                    data={brokenEntries}
                    columns={[
                      {
                        header: 'Main File',
                        enableSorting: false,
                        accessorKey: 'mainfile',
                      },
                      {
                        header: 'Upload ID',
                        enableSorting: false,
                        accessorKey: 'upload_id',
                        grow: true,
                        Cell: (props) => (
                          <Box
                            sx={{display: 'flex', gap: 1, alignItems: 'center'}}
                          >
                            <Tooltip title='The persistent and globally unique identifier for the upload of the entry'>
                              <a
                                href={`/projects/${props.cell.getValue() as string}`}
                                target='_blank'
                                rel='noreferrer'
                              >
                                {props.cell.getValue() as string}
                              </a>
                            </Tooltip>
                            <CopyToClipboard value={props.cell.getValue()} />
                          </Box>
                        ),
                      },
                    ]}
                    pagination={{
                      page: 0,
                      page_size: 5,
                      total: 1,
                      order: 'asc',
                      order_by: 'name',
                    }}
                  />
                </DialogContentText>
              )}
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
                Delete anyway {rowsToDelete.length} {entriesLabel}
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
