//FIXME DownloadIcon vs CloudDownloadIcon
import {
  Alert,
  Box,
  Chip,
  Collapse,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Theme,
  Tooltip,
} from '@mui/material'
import {Link, useNavigate} from '@tanstack/react-router'
import {MRT_TableInstance} from 'material-react-table'
import {useCallback, useMemo, useState} from 'react'
import {useDropzone} from 'react-dropzone'

import {useFileUpload} from '../../api/mutations'
import {useIsApiLoading} from '../../api/useApi'
import {
  CloudDownloadIcon,
  DeleteIcon,
  EditIcon,
  ParentDirectoryIcon,
} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PageActions} from '../../components/page/PageActions'
import {getRawFileUrl} from '../../components/routing/utils'
import {ColumnDef} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import DropZone from '../../components/upload/DropZone'
import UploadDialog from '../../components/upload/UploadDialog'
import {isOverwriteConflictError} from '../../components/upload/uploadErrors'
import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import {PlaceholderDialog} from '../../utils/PlaceholderAction'
import {ENV} from '../../utils/env'
import {approxInteger} from '../../utils/utils'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'
import ProjectFilesDeleteDialog, {
  ProjectFileRow,
} from './ProjectFilesDeleteDialog'
import {DirectoryOrFileIcon} from './ProjectFilesNav'
import ProjectFilesRenameFile from './ProjectFilesRenameFile'
import ProjectFilesSelectDialog from './ProjectFilesSelectDialog'

type ProjectFilesTableProps = {
  projectId: string
  path: string
  navigatePath?: (path: string) => string
  data: DirectoryResponse | FileResponse
  onDeleted?: () => void
}

function MoveAction() {
  const [open, setOpen] = useState(false)
  const handleSelect = useCallback(() => setOpen(true), [setOpen])
  const handleClose = useCallback(() => setOpen(false), [setOpen])
  return (
    <>
      <PlaceholderDialog
        open={open}
        onClose={handleClose}
        description={
          <div>
            This will move the file or directory to the selected destination.
            The action will only be performed after confirmation and checking if
            the files can be safely renamed without breaking references.
          </div>
        }
      />
      <ProjectFilesSelectDialog
        component={MenuItem}
        title='Move'
        description='Select the directory where you want to move the file(s).'
        selectButtonLabel='Move'
        onSelect={handleSelect}
        key='move'
      >
        <ListItemIcon></ListItemIcon>
        <ListItemText>Move</ListItemText>
      </ProjectFilesSelectDialog>
    </>
  )
}

export default function ProjectFilesTable({
  projectId,
  data,
  path,
  navigatePath,
  onDeleted,
  ...nomadTableProps
}: ProjectFilesTableProps) {
  const navigate = useNavigate()
  const [resetRowSelectionFunction, setResetRowSelectionFunction] = useState<
    () => void
  >(() => {
    return () => {}
  })
  const [rowsToDelete, setRowsToDelete] = useState<ProjectFileRow[]>([])
  const [rowToRename, setRowToRename] = useState<ProjectFileRow | null>(null)
  const [isLoading] = useIsApiLoading()
  const parentPath =
    path.length > 0
      ? `/projects/${projectId}/files/${path.split('/').slice(0, -1).join('/')}`
      : undefined
  const {isPage, entity, navigateToEntry} = useSelect()
  const rawFileUrl = getRawFileUrl(path)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [pendingFiles, setPendingFiles] = useState<FileList | File[] | null>(
    null,
  )
  const [overwriteFileName, setOverwriteFileName] = useState<string | null>(
    null,
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {mutateAsync: uploadFiles} = useFileUpload(projectId, rawFileUrl)

  const handleFileUpload = useCallback(
    async (files: FileList | File[] | null, overwrite = false) => {
      if (!files) throw Error('No files found for file upload.')
      setUploadProgress(0)
      try {
        await uploadFiles({
          files,
          overwriteIfExists: overwrite,
          onUploadProgress: (progressEvent) => {
            if (!progressEvent.total) return
            setUploadProgress(
              (progressEvent.loaded * 100) / progressEvent.total,
            )
          },
        })
        setUploadProgress(100)
        setPendingFiles(null)
        setOverwriteFileName(null)
      } catch (error) {
        if (isOverwriteConflictError(error)) {
          setPendingFiles(files)
          setOverwriteFileName(Array.from(files)[0]?.name || '')
          return
        }
        throw error
      } finally {
        setUploadProgress(null)
      }
    },
    [uploadFiles],
  )

  async function handleDrop(files: FileList | File[] | null) {
    try {
      await handleFileUpload(files)
    } catch (error) {
      setErrorMessage((error as Error).message)
    }
  }

  const {getRootProps, getInputProps, isDragActive} = useDropzone({
    onDrop: handleDrop,
    noClick: true,
    noKeyboard: true,
  })
  const handleDownload = useCallback(
    async (row: ProjectFileRow) => {
      const isFile = row.m_is === 'File'
      const shouldCompress = (!isFile).toString()

      // Raw file url can sometimes have a trailing /
      const filePath =
        rawFileUrl === 'raw/'
          ? `${rawFileUrl}${row.name}`
          : `${rawFileUrl}/${row.name}`

      const downloadPath = `${ENV.API_URL}/uploads/${projectId}/${filePath}?compress=${shouldCompress}`
      window.location.assign(downloadPath)
    },
    [rawFileUrl, projectId],
  )

  const tableData = useMemo(() => {
    const tableData = []
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'object' && key !== 'm_response') {
        const updatedValue = {...value, ['name']: key} as FileResponseWithName &
          DirectoryResponseWithName
        tableData.push(updatedValue)
      }
    }
    return tableData
  }, [data])

  const columns = useMemo<
    ColumnDef<FileResponseWithName & DirectoryResponseWithName>[]
  >(
    () => [
      {
        enableSorting: false,
        accessorKey: 'name',
        header: 'Name',
        grow: 1,
        Cell: ({cell}) => (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              gap: 1,
              flexWrap: 'nowrap',
              '& .MuiSvgIcon-root': {
                color: (theme: Theme) => theme.palette.action.active,
              },
            }}
          >
            <DirectoryOrFileIcon
              type={cell.row.original.m_is as unknown as 'Directory' | 'File'}
            />
            {cell.row.original.name}
            {cell.row.original.entry && (
              <Chip color='primary' label='entry' size='small' />
            )}
          </Box>
        ),
      },
      {
        enableSorting: false,
        accessorKey: 'size',
        header: 'Size',
        size: 100,
        Cell: ({cell}) => approxInteger(cell.getValue<number>()),
      },
    ],
    [],
  )

  const rowContextMenuItems = useCallback(
    (row: DirectoryResponseWithName & FileResponseWithName) => {
      const contextMenuItems = [
        <MenuItem
          key='open file'
          component={Link}
          to={navigatePath?.(row.name) || `../${path}/${row.name}`}
        >
          <ListItemIcon />
          <ListItemText>Open {(row.m_is || '').toLowerCase()}</ListItemText>
        </MenuItem>,
        <Divider key='devider-1' />,
        <MenuItem
          key='rename'
          onClick={() => setRowToRename(row)}
          disabled={row.m_is === 'Directory'}
        >
          <ListItemIcon>
            <EditIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Rename</ListItemText>
        </MenuItem>,
        <MoveAction key='move' />,
        <MenuItem key='delete' onClick={() => setRowsToDelete([row])}>
          <ListItemIcon>
            <DeleteIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>,
        <Divider key='divider-2' />,
        <MenuItem
          key='download'
          onClick={() => handleDownload(row)}
          disabled={isLoading}
        >
          <ListItemIcon>
            <CloudDownloadIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Download</ListItemText>
        </MenuItem>,
      ]
      if (row.entry) {
        contextMenuItems.unshift(
          <MenuItem
            key='open entry'
            component={Link}
            to={
              row.entry
                ? `/projects/${projectId}/entries/${row.entry.entry_id}`
                : '#'
            }
          >
            <ListItemIcon />
            <ListItemText>Open entry</ListItemText>
          </MenuItem>,
        )
      }
      return contextMenuItems
    },
    [navigatePath, projectId, handleDownload, isLoading, path],
  )

  const toolbarSelectActions = useCallback(
    ({
      getSelectedRowModel,
      resetRowSelection,
    }: MRT_TableInstance<FileResponseWithName & DirectoryResponseWithName>) => {
      const downloadFile = async (
        row: FileResponseWithName & DirectoryResponseWithName,
      ) => {
        const isFile = row.m_is === 'File'
        const shouldCompress = (!isFile).toString()
        // Raw file url can sometimes have a trailing /
        const filePath =
          rawFileUrl === 'raw/'
            ? `${rawFileUrl}${row.name}`
            : `${rawFileUrl}/${row.name}`

        const downloadPath = `${ENV.API_URL}/uploads/${projectId}/${filePath}?compress=${shouldCompress}`
        window.location.assign(downloadPath)
      }
      const handleDownload = async () => {
        const selectedRows = getSelectedRowModel().rows
        for (let index = 0; index < selectedRows.length; index++) {
          const item = selectedRows[index]
          await downloadFile(item.original)
          // This prevents the browser multi download blocking
          await new Promise((resolve) => setTimeout(resolve, 1000))
        }
      }
      const handleDeleteMultipleFiles = async () => {
        const selectedRows = getSelectedRowModel().rows.map((i) => i.original)
        setRowsToDelete(selectedRows)
        if (resetRowSelection) {
          setResetRowSelectionFunction(() => resetRowSelection)
        }
      }
      return (
        <>
          <IconButton onClick={handleDownload} color='inherit'>
            <CloudDownloadIcon />
          </IconButton>
          <IconButton onClick={handleDeleteMultipleFiles} color='inherit'>
            <DeleteIcon />
          </IconButton>
        </>
      )
    },
    [rawFileUrl, projectId],
  )

  const isDisabledRow = useCallback(
    (data: FileResponseWithName & DirectoryResponseWithName) => {
      if (entity === 'directory') {
        return data.m_is === 'File'
      }
      return false
    },
    [entity],
  )

  return (
    <>
      {rowToRename && (
        <ProjectFilesRenameFile
          rowToRename={rowToRename}
          onClose={() => setRowToRename(null)}
          onCancel={() => setRowToRename(null)}
          uploadId={projectId as string}
        />
      )}
      <UploadDialog
        progress={uploadProgress}
        overwriteFileName={overwriteFileName}
        onConfirmOverwrite={() =>
          pendingFiles && void handleFileUpload(pendingFiles, true)
        }
        onCancelOverwrite={() => {
          setPendingFiles(null)
          setOverwriteFileName(null)
        }}
      />
      <ProjectFilesDeleteDialog
        open={rowsToDelete.length > 0}
        rowsToDelete={rowsToDelete}
        uploadId={projectId as string}
        onDeleted={() => {
          onDeleted?.()
          resetRowSelectionFunction()
          setRowsToDelete([])
        }}
        onCancel={() => setRowsToDelete([])}
      />
      <Collapse in={!!errorMessage}>
        <Alert
          severity='error'
          onClose={() => setErrorMessage(null)}
          sx={{mb: 2}}
        >
          {errorMessage}
        </Alert>
      </Collapse>
      <DropZone
        rootProps={getRootProps()}
        inputProps={getInputProps()}
        isDragActive={isDragActive}
      >
        <RoutingTable
          pagination={
            'm_response' in data ? data.m_response?.pagination : undefined
          }
          paginationType='page'
          onRowClick={(data) => {
            if (data.entry && navigateToEntry) {
              const path = isPage
                ? `/projects/${projectId}/entries/${data.entry.entry_id}`
                : `/projects/${projectId}/entries/${data.entry.entry_id}/archive`

              navigate({to: path})
            } else if (typeof data.name === 'string') {
              navigate({
                to: navigatePath?.(data.name) || `../${path}/${data.name}`,
              })
            }
          }}
          rowContextMenuItems={isPage ? rowContextMenuItems : undefined}
          stackedToolbarContent={false}
          toolbarCustomActions={() =>
            parentPath ? (
              <PageActions
                disableMargin
                xs={{
                  left: (
                    <Tooltip title='Go to parent directory'>
                      <IconButton onClick={() => navigate({to: parentPath})}>
                        <ParentDirectoryIcon />
                      </IconButton>
                    </Tooltip>
                  ),
                }}
              />
            ) : null
          }
          toolbarSelectActions={isPage ? toolbarSelectActions : undefined}
          isDisabledRow={isDisabledRow}
          {...nomadTableProps}
          columns={columns}
          data={tableData}
        />
      </DropZone>
    </>
  )
}
