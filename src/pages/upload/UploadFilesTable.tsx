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
  Tooltip,
} from '@mui/material'
import {MRT_TableInstance} from 'material-react-table'
import {useCallback, useMemo, useState} from 'react'
import {useDropzone} from 'react-dropzone'

import {
  CloudDownloadIcon,
  DeleteIcon,
  EditIcon,
  ParentDirectoryIcon,
} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {ColumnDef} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import {useIsApiLoading} from '../../hooks/useApi'
import useFileUpload from '../../hooks/useFileUpload'
import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import PlaceholderAction, {
  PlaceholderDialog,
} from '../../utils/PlaceholderAction'
import {ENV} from '../../utils/env'
import {approxInteger} from '../../utils/utils'
import {DirectoryResponseWithName, FileResponseWithName} from './UploadFiles'
import {DirectoryOrFileIcon} from './UploadFilesNav'
import UploadFilesSelectDialog from './UploadFilesSelectDialog'
import UploadProgressDialog from './UploadProgressDialog'
import uploadRoute, {pathRoute} from './uploadRoute'

type UploadFilesTableProps = {
  data: DirectoryResponse | FileResponse
  navigatePath?: (path: string) => string | string[]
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
      <UploadFilesSelectDialog
        component={MenuItem}
        title='Move'
        description='Select the directory where you want to move the file(s).'
        selectButtonLabel='Move'
        onSelect={handleSelect}
        key='move'
      >
        <ListItemIcon></ListItemIcon>
        <ListItemText>Move</ListItemText>
      </UploadFilesSelectDialog>
    </>
  )
}

export default function UploadFilesTable({
  data,
  navigatePath = (path) => path,
  ...nomadTableProps
}: UploadFilesTableProps) {
  const {index, fullMatch, url, navigate} = useRoute()
  const [isLoading] = useIsApiLoading()
  const {upload_id} = useRouteData(uploadRoute)
  const hasParent = fullMatch[index].route.path === pathRoute.path
  const {isPage, entity, navigateToEntry} = useSelect()
  const {rawFileUrl} = useRoute()
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {handleFileUpload} = useFileUpload(
    `uploads/${upload_id}/${rawFileUrl}`,
    setUploadProgress,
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
    async (row: DirectoryResponseWithName & FileResponseWithName) => {
      const isFile = row.m_is === 'File'
      const shouldCompress = (!isFile).toString()

      // Raw file url can sometimes have a trailing /
      const filePath =
        rawFileUrl === 'raw/'
          ? `${rawFileUrl}${row.name}`
          : `${rawFileUrl}/${row.name}`

      const downloadPath = `${ENV.API_URL}/uploads/${upload_id}/${filePath}?compress=${shouldCompress}`
      window.location.assign(downloadPath)
    },
    [rawFileUrl, upload_id],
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
                color: (theme) => theme.palette.action.active,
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
          to={url({path: navigatePath(row.name)})}
        >
          <ListItemIcon />
          <ListItemText>Open {(row.m_is || '').toLowerCase()}</ListItemText>
        </MenuItem>,
        <Divider key='devider-1' />,
        <PlaceholderAction
          component={MenuItem}
          key='rename'
          description={
            <div>
              This will open a dialog to rename the file or directory. The
              action will only be performed after confirmation and checking if
              the files can be safely renamed without breaking references.
            </div>
          }
        >
          <ListItemIcon>
            <EditIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Rename</ListItemText>
        </PlaceholderAction>,
        <MoveAction key='move' />,
        <PlaceholderAction
          component={MenuItem}
          key='delete'
          description={
            <div>
              This will delete the file or directory and all its contents, after
              confirmation and checking if the files can be safely deleted
              without breaking references.
            </div>
          }
        >
          <ListItemIcon>
            <DeleteIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </PlaceholderAction>,
        <Divider key='divider-2' />,
        <PlaceholderAction
          key='download'
          component={MenuItem}
          description={
            <div>
              This will open a browser download dialog to let you download the
              file (or directory as a zip).
            </div>
          }
        >
          <ListItemIcon>
            <CloudDownloadIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Download</ListItemText>
        </PlaceholderAction>,
        ...(row.m_is === 'File'
          ? [
              <PlaceholderAction
                key='raw'
                component={MenuItem}
                description='This will open the raw file contents in a new tab.'
              >
                <ListItemIcon></ListItemIcon>
                <ListItemText>View raw</ListItemText>
              </PlaceholderAction>,
            ]
          : []),
      ]
      if (row.entry) {
        contextMenuItems.unshift(
          <MenuItem
            key='open entry'
            component={Link}
            to={
              row.entry
                ? url({
                    path: `/uploads/${upload_id}/entries/${row.entry.entry_id}`,
                  })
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
    [url, navigatePath, upload_id],
  )

  const toolbarSelectActions = useCallback(
    ({
      getSelectedRowModel,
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

        const downloadPath = `${ENV.API_URL}/uploads/${upload_id}/${filePath}?compress=${shouldCompress}`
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
      return (
        <>
          <IconButton onClick={handleDownload} color='inherit'>
            <CloudDownloadIcon />
          </IconButton>
          <IconButton onClick={() => confirm('Delete')} color='inherit'>
            <DeleteIcon />
          </IconButton>
        </>
      )
    },
    [rawFileUrl, upload_id],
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
      <UploadProgressDialog progress={uploadProgress} />
      <Collapse in={!!errorMessage}>
        <Alert
          severity='error'
          onClose={() => setErrorMessage(null)}
          sx={{mb: 2}}
        >
          {errorMessage}
        </Alert>
      </Collapse>
      <Box sx={{position: 'relative'}}>
        <div {...getRootProps()}>
          <input {...getInputProps()} />
          {isDragActive && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: '#555555AA',
                border: '2px dashed',
                borderColor: 'primary.main',
                borderRadius: 1,
                zIndex: 1000,
              }}
            />
          )}
          <RoutingTable
            paginationType='page'
            onRowClick={(data) => {
              if (data.entry && navigateToEntry) {
                const path = isPage
                  ? `/uploads/${upload_id}/entries/${data.entry.entry_id}`
                  : `/uploads/${upload_id}/entries/${data.entry.entry_id}/archive`

                navigate({path})
              } else if (typeof data.name === 'string') {
                navigate({path: navigatePath(data.name)})
              }
            }}
            rowContextMenuItems={isPage ? rowContextMenuItems : undefined}
            toolbarCustomActions={() =>
              hasParent && (
                <Tooltip title='Go to parent directory'>
                  <IconButton
                    onClick={() => navigate({path: navigatePath('..')})}
                  >
                    <ParentDirectoryIcon />
                  </IconButton>
                </Tooltip>
              )
            }
            toolbarSelectActions={isPage ? toolbarSelectActions : undefined}
            isDisabledRow={isDisabledRow}
            {...nomadTableProps}
            columns={columns}
            data={tableData}
          />
        </div>
      </Box>
    </>
  )
}
