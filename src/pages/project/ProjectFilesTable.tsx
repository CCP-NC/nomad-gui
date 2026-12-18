//FIXME DownloadIcon vs CloudDownloadIcon
import {
  Box,
  Chip,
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

import {useCreateNewFolder, useFileUpload} from '../../api/mutations'
import {useIsApiLoading} from '../../api/useApi'
import {
  ArticleOutlinedIcon,
  CloudDownloadIcon,
  CopyIcon,
  DeleteIcon,
  EditIcon,
  FileOpenOutlinedIcon,
  FolderOpenOutlinedIcon,
  MoveFileIcon,
  OpenInNewIcon,
  ParentDirectoryIcon,
} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PageActions} from '../../components/page/PageActions'
import {
  entryLinkProcessingMessage,
  isEntryLinkDisabled,
} from '../../components/project/entryLinkProcessing'
import {useProjectAutoReprocess} from '../../components/project/useProjectAutoReprocess'
import {encodeURIPath, getRawFileUrl} from '../../components/routing/utils'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {ColumnDef} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import DropZone from '../../components/upload/DropZone'
import UploadDialog from '../../components/upload/UploadDialog'
import {isOverwriteConflictError} from '../../components/upload/uploadErrors'
import useAuth from '../../hooks/useAuth'
import useEntryServerLayoutPrefetch from '../../hooks/useEntryServerLayoutPrefetch'
import {usePermissions} from '../../hooks/usePermissions'
import {
  DirectoryResponse,
  FileResponse,
  UploadResponse,
} from '../../models/graphResponseModels'
import {refreshBrowserAuth} from '../../utils/authCookie'
import {ENV} from '../../utils/env'
import {getParentFolderPath} from '../../utils/filePaths'
import {PermissionsData} from '../../utils/permissions'
import {approxInteger, getRelativePath, makeFile} from '../../utils/utils'
import {DirectoryResponseWithName, FileResponseWithName} from './ProjectFiles'
import {dispatchNmrFilesUploaded} from './NmrMetadataDialog'
import ProjectFilesCopyMoveFileDialog from './ProjectFilesCopyMoveFileDialog'
import ProjectFilesDeleteDialog, {
  ProjectFileRow,
} from './ProjectFilesDeleteDialog'
import {DirectoryOrFileIcon} from './ProjectFilesNav'
import ProjectFilesRenameFileOrFolder from './ProjectFilesRenameFileOrFolder'

const entryChipLabel = (
  <Box sx={{display: 'inline-flex', alignItems: 'center', gap: 0.5}}>
    entry
    <OpenInNewIcon
      fontSize='small'
      sx={(theme: Theme) => ({
        color: `${theme.palette.primary.contrastText} !important`,
      })}
    />
  </Box>
)

type ProjectFilesTableProps = {
  projectId: string
  project: PermissionsData & Pick<UploadResponse, 'process_running'>
  path: string
  navigatePath?: (path: string) => string
  data: DirectoryResponse | FileResponse
  onDeleted?: () => void
}

/**
 * Groups files by their parent directory path.
 *
 * Each key in the returned map is the directory path of the files it contains,
 * relative to `basePath`. Files at the root level are grouped under the empty
 * string key `''`.
 *
 * @param files - The files to group, typically from a drop or input event.
 * @param basePath - Optional prefix prepended to each directory path (e.g. the
 *   current upload target path).
 */
function groupFilesByDir(files: FileList | File[], basePath: string = '') {
  const filesByDir = new Map<string, File[]>()
  Array.from(files).forEach((file) => {
    const relPath = getRelativePath(file)
    const sepIndex = relPath.lastIndexOf('/')
    const dirPath = [basePath, relPath.substring(0, sepIndex)]
      .filter(Boolean)
      .join('/')

    const group = filesByDir.get(dirPath) ?? []
    group.push(file)
    filesByDir.set(dirPath, group)
  })

  return filesByDir
}

export default function ProjectFilesTable({
  projectId,
  project,
  data,
  path,
  navigatePath,
  onDeleted,
  ...nomadTableProps
}: ProjectFilesTableProps) {
  const navigate = useNavigate()
  const auth = useAuth()
  const [resetRowSelectionFunction, setResetRowSelectionFunction] = useState<
    () => void
  >(() => {
    return () => {}
  })
  const [rowsToDelete, setRowsToDelete] = useState<ProjectFileRow[]>([])
  const [rowToRename, setRowToRename] = useState<ProjectFileRow | null>(null)
  const [rowToMove, setRowToMove] = useState<ProjectFileRow | null>(null)
  const [rowToCopy, setRowToCopy] = useState<ProjectFileRow | null>(null)
  const [isLoading] = useIsApiLoading()
  const parentPath =
    path.length > 0
      ? `/projects/${projectId}/files/${getParentFolderPath(path)}`
      : undefined
  const {isPage, entity} = useSelect()
  const {prefetchEntry} = useEntryServerLayoutPrefetch()
  const {canWrite} = usePermissions(project)
  const entryLinksDisabled = isEntryLinkDisabled(project)
  const encodedPath = encodeURIPath(path)
  const [batchProgress, setBatchProgress] = useState<number | null>(null)
  const [dirProgress, setDirProgress] = useState<number | null>(null)
  const [pendingFiles, setPendingFiles] = useState<FileList | File[] | null>(
    null,
  )
  const [overwriteFileNames, setOverwriteFileNames] = useState<string[] | null>(
    null,
  )
  // const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [autoReprocessEnabled] = useProjectAutoReprocess()

  const {showError} = useSnackbar()
  const {mutateAsync: mutateFileUpload} = useFileUpload(projectId)
  const {mutateAsync: mutateCreateNewFolder} = useCreateNewFolder(projectId)
  const navigateToDownload = useCallback(
    async (url: string) => {
      let ready = false
      try {
        ready = await refreshBrowserAuth(auth)
      } catch {
        // Unexpected renewal errors also prevent navigation.
      }
      if (!ready) {
        showError(
          'Could not renew your session. Check your connection and retry. If the problem persists, sign out and sign in again.',
        )
        return
      }
      window.location.assign(url)
    },
    [auth, showError],
  )

  const createDirs = useCallback(
    (dirs: string[]) => {
      const leafDirs = dirs.filter(
        (dir) => !dirs.some((other) => other.startsWith(dir + '/')),
      )
      const lastIndex = leafDirs.length - 1
      return Promise.all(
        leafDirs.map((dir, index) => {
          const sepIndex = dir.lastIndexOf('/')
          const targetPath = sepIndex > -1 ? dir.slice(0, sepIndex) : ''
          const folderName = sepIndex > -1 ? dir.slice(sepIndex + 1) : dir
          return mutateCreateNewFolder({
            targetPath,
            folderName,
            ignoreIfExists: true,
            skipInvalidation: index != lastIndex,
          })
        }),
      )
    },
    [mutateCreateNewFolder],
  )

  const uploadFiles = useCallback(
    async ({
      files,
      overwriteIfExists = false,
      skipCreateDirs = false,
    }: {
      files: FileList | File[] | null
      overwriteIfExists?: boolean
      skipCreateDirs?: boolean
    }) => {
      if (!files) throw Error('No files found for file upload.')

      const filesByDir = groupFilesByDir(files, encodedPath)
      if (!skipCreateDirs)
        await createDirs([...filesByDir.keys()].filter(Boolean))

      const totalDirs = filesByDir.size
      if (totalDirs > 1) setBatchProgress(0)
      let completedDirs = 0

      const entries = [...filesByDir.entries()]
      let failedIndex = 0

      try {
        for (let i = 0; i < entries.length; i++) {
          failedIndex = i
          const isLastBatch = i + 1 == entries.length
          setDirProgress(0)

          const [dir, dirFiles] = entries[i]
          const flatFiles = dirFiles.map((f) => makeFile(f.name, f.name, f))
          await mutateFileUpload({
            targetPath: dir,
            files: flatFiles,
            overwriteIfExists,
            onUploadProgress: (progressEvent) => {
              if (!progressEvent.total) return
              setDirProgress((progressEvent.loaded * 100) / progressEvent.total)
            },
            triggerProcessing: autoReprocessEnabled && isLastBatch,
            skipInvalidation: !isLastBatch,
            autoDecompress: dir === '',
          })

          completedDirs++
          if (totalDirs > 1) setBatchProgress((completedDirs / totalDirs) * 100)
        }
        setPendingFiles(null)
        setOverwriteFileNames(null)
        const uploadedMagres = entries.flatMap(([dir, dirFiles]) => {
          const decodedDir = dir
            ? dir
                .split('/')
                .map((seg) => {
                  try {
                    return decodeURIComponent(seg)
                  } catch {
                    return seg
                  }
                })
                .join('/')
            : ''
          return dirFiles
            .filter((f) => f.name.toLowerCase().endsWith('.magres'))
            .map((f) => (decodedDir ? `${decodedDir}/${f.name}` : f.name))
        })
        if (uploadedMagres.length > 0 && projectId) {
          dispatchNmrFilesUploaded(String(projectId), uploadedMagres)
        }
      } catch (error) {
        if (isOverwriteConflictError(error)) {
          const remainingFiles = entries
            .slice(failedIndex)
            .flatMap(([, dirFiles]) => dirFiles)
          setPendingFiles(remainingFiles)
          setOverwriteFileNames(Array.from(remainingFiles).map((f) => f?.name))
          return
        }
        throw error
      } finally {
        setBatchProgress(null)
        setDirProgress(null)
      }
    },
    [createDirs, mutateFileUpload, autoReprocessEnabled, encodedPath],
  )

  async function handleDrop(files: FileList | File[] | null) {
    if (!canWrite) return
    try {
      await uploadFiles({files})
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error)
      showError((error as Error).message)
    }
  }

  const {getRootProps, getInputProps, isDragActive} = useDropzone({
    onDrop: handleDrop,
    noClick: true,
    noKeyboard: true,
    disabled: !canWrite,
  })

  const handleDownload = useCallback(
    async (row: ProjectFileRow) => {
      const isFile = row.m_is === 'File'
      const shouldCompress = (!isFile).toString()
      const filePath = [path, row.name].filter(Boolean).join('/')
      const rawFileUrl = getRawFileUrl(filePath)

      const downloadPath = `${ENV.API_URL}/uploads/${projectId}/${rawFileUrl}?compress=${shouldCompress}`
      await navigateToDownload(downloadPath)
    },
    [navigateToDownload, path, projectId],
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
              alignItems: 'center',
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
            <Box
              component='span'
              sx={{display: 'inline-flex', alignItems: 'center'}}
            >
              {cell.row.original.name}
            </Box>
            {cell.row.original.entry && (
              <Box
                sx={{display: 'inline-flex', alignItems: 'center', gap: 0.25}}
              >
                {entryLinksDisabled ? (
                  // The span keeps clicks on the disabled chip from opening the file
                  <Tooltip title={entryLinkProcessingMessage}>
                    <span onClick={(event) => event.stopPropagation()}>
                      <Chip
                        color='primary'
                        label={entryChipLabel}
                        aria-label='open entry overview'
                        size='small'
                        disabled
                      />
                    </span>
                  </Tooltip>
                ) : (
                  <Chip
                    component={Link}
                    to={`/projects/${projectId}/entries/${cell.row.original.entry.entry_id}`}
                    color='primary'
                    onMouseEnter={() =>
                      prefetchEntry(cell.row.original.entry?.entry_id)
                    }
                    onFocus={() =>
                      prefetchEntry(cell.row.original.entry?.entry_id)
                    }
                    label={entryChipLabel}
                    clickable
                    aria-label='open entry overview'
                    size='small'
                  />
                )}
              </Box>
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
    [entryLinksDisabled, prefetchEntry, projectId],
  )

  const rowContextMenuItems = useCallback(
    (row: DirectoryResponseWithName & FileResponseWithName) => {
      const contextMenuItems = [
        <MenuItem
          key='open file'
          component={Link}
          to={navigatePath?.(row.name) || `../${path}/${row.name}`}
        >
          <ListItemIcon>
            {row.m_is === 'Directory' ? (
              <FolderOpenOutlinedIcon fontSize='small' />
            ) : (
              <FileOpenOutlinedIcon fontSize='small' />
            )}
          </ListItemIcon>
          <ListItemText>Open {(row.m_is || '').toLowerCase()}</ListItemText>
        </MenuItem>,
        <Divider key='devider-1' />,
        <MenuItem
          key='rename'
          disabled={!canWrite}
          onClick={() => setRowToRename(row)}
        >
          <ListItemIcon>
            <EditIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Rename</ListItemText>
        </MenuItem>,
        <MenuItem
          key='move'
          disabled={!canWrite}
          onClick={() => setRowToMove(row)}
        >
          <ListItemIcon>
            <MoveFileIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Move</ListItemText>
        </MenuItem>,
        <MenuItem
          key='copy'
          disabled={!canWrite}
          onClick={() => setRowToCopy(row)}
        >
          <ListItemIcon>
            <CopyIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Copy</ListItemText>
        </MenuItem>,
        <MenuItem
          key='delete'
          disabled={!canWrite}
          onClick={() => setRowsToDelete([row])}
        >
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
          entryLinksDisabled ? (
            // Disabled menu items cannot show a tooltip, hence the secondary text
            <MenuItem key='open entry' disabled>
              <ListItemIcon>
                <ArticleOutlinedIcon fontSize='small' />
              </ListItemIcon>
              <ListItemText
                primary='Open entry'
                secondary={entryLinkProcessingMessage}
                slotProps={{secondary: {sx: {whiteSpace: 'normal'}}}}
              />
            </MenuItem>
          ) : (
            <MenuItem
              key='open entry'
              component={Link}
              to={`/projects/${projectId}/entries/${row.entry.entry_id}`}
            >
              <ListItemIcon>
                <ArticleOutlinedIcon fontSize='small' />
              </ListItemIcon>
              <ListItemText>Open entry</ListItemText>
            </MenuItem>
          ),
        )
      }
      return contextMenuItems
    },
    [
      canWrite,
      entryLinksDisabled,
      navigatePath,
      projectId,
      handleDownload,
      isLoading,
      path,
    ],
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
        const filePath = [path, row.name].filter(Boolean).join('/')
        const rawFileUrl = getRawFileUrl(filePath)

        const downloadPath = `${ENV.API_URL}/uploads/${projectId}/${rawFileUrl}?compress=${shouldCompress}`
        await navigateToDownload(downloadPath)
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
          <IconButton
            onClick={handleDownload}
            aria-label='Download selected files and folders'
            color='inherit'
            data-testid='toolbar-download-selected'
          >
            <CloudDownloadIcon />
          </IconButton>
          <IconButton
            onClick={handleDeleteMultipleFiles}
            aria-label='Delete selected files and folders'
            color='inherit'
            disabled={!canWrite}
            data-testid='toolbar-delete-selected'
          >
            <DeleteIcon />
          </IconButton>
        </>
      )
    },
    [canWrite, navigateToDownload, path, projectId],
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
        <ProjectFilesRenameFileOrFolder
          rowToRename={rowToRename}
          onClose={() => setRowToRename(null)}
          onCancel={() => setRowToRename(null)}
          uploadId={projectId as string}
        />
      )}
      {rowToMove && (
        <ProjectFilesCopyMoveFileDialog
          mode='move'
          rowToMove={rowToMove}
          onClose={() => setRowToMove(null)}
          onCancel={() => setRowToMove(null)}
          uploadId={projectId as string}
        />
      )}
      {rowToCopy && (
        <ProjectFilesCopyMoveFileDialog
          mode='copy'
          rowToMove={rowToCopy}
          onClose={() => setRowToCopy(null)}
          onCancel={() => setRowToCopy(null)}
          uploadId={projectId as string}
        />
      )}
      <UploadDialog
        batchProgress={batchProgress}
        dirProgress={dirProgress}
        overwriteFileNames={overwriteFileNames}
        onConfirmOverwrite={() => {
          if (!pendingFiles) return
          setOverwriteFileNames(null)
          return void uploadFiles({
            files: pendingFiles,
            overwriteIfExists: true,
            skipCreateDirs: true,
          })
        }}
        onCancelOverwrite={() => {
          setPendingFiles(null)
          setOverwriteFileNames(null)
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
      <DropZone
        rootProps={getRootProps({id: 'project-files-dropzone'})}
        inputProps={getInputProps()}
        isDragActive={isDragActive}
      >
        <RoutingTable
          pagination={
            'm_response' in data ? data.m_response?.pagination : undefined
          }
          paginationType='page'
          getRowLink={(data) => {
            if (typeof data.name === 'string') {
              return {
                to: navigatePath?.(data.name) || `../${path}/${data.name}`,
              }
            }
            return undefined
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
                      <IconButton
                        aria-label='Go to parent directory'
                        onClick={() => navigate({to: parentPath})}
                      >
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
