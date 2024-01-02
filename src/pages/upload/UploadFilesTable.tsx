import ParentDirectoryIcon from '@mui/icons-material/ArrowUpwardOutlined'
import DownloadIcon from '@mui/icons-material/CloudDownload'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import {
  Button,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Tooltip,
} from '@mui/material'
import {useCallback, useMemo} from 'react'

import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import NomadTable, {
  ColumnDef,
  NomadTableProps,
} from '../../components/table/NomadTable'
import {
  DirectoryResponse,
  EntryResponse,
  FileResponse,
} from '../../models/responseModels'
import {DirectoryResponseWithName, FileResponseWithName} from './UploadFiles'
import UploadFilesSelectDialog from './UploadFilesSelectDialog'
import uploadRoute from './uploadRoute'

type UploadFilesTableProps = {
  data: DirectoryResponse | FileResponse
  navigate: (path: string) => void
  variant?: 'page' | 'dialog'
} & Pick<NomadTableProps<DirectoryResponse | FileResponse>, 'isDisabledRow'>

const stopPropagation = (e: React.MouseEvent) => e.stopPropagation()

export default function UploadFilesTable({
  data,
  navigate,
  variant = 'page',
  ...nomadTableProps
}: UploadFilesTableProps) {
  const {index, fullMatch, url} = useRoute()
  const {upload_id} = useRouteData(uploadRoute)
  const hasParent = fullMatch[index - 1].route.routeId !== uploadRoute.routeId

  const tableData = useMemo(() => {
    const tableData = []
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'object' && key !== 'm_response') {
        const updatedValue = {...value, ['name']: key} as
          | FileResponseWithName & DirectoryResponseWithName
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
      },
      {
        enableSorting: false,
        accessorKey: 'entry',
        header: 'Entry',
        size: 130,
        // muiTableBodyCellProps: (props) => ({...props}),
        Cell: ({cell}) => {
          const value = cell.getValue<EntryResponse | undefined>()
          return value ? (
            <Button
              variant='contained'
              size='small'
              component={Link}
              onClick={stopPropagation}
              sx={{marginY: -1}}
              to={url({
                path: `/uploads/${upload_id}/entries/${value.entry_id}`,
              })}
            >
              Open entry
            </Button>
          ) : (
            ''
          )
        },
      },
      {
        enableSorting: false,
        accessorKey: 'size',
        header: 'Size',
        size: 100,
      },
    ],
    [upload_id, url],
  )

  const rowContextMenuItems = useCallback(
    (row: DirectoryResponseWithName | FileResponseWithName) => [
      <MenuItem key='open'>
        <ListItemIcon />
        <ListItemText>Open</ListItemText>
      </MenuItem>,
      <Divider key='devider-1' />,
      <MenuItem key='rename'>
        <ListItemIcon>
          <EditIcon fontSize='small' />
        </ListItemIcon>
        <ListItemText>Rename</ListItemText>
      </MenuItem>,
      <UploadFilesSelectDialog component={MenuItem} key='move'>
        <ListItemIcon></ListItemIcon>
        <ListItemText>Move</ListItemText>
      </UploadFilesSelectDialog>,
      <MenuItem key='delete' onClick={() => confirm('Delete')}>
        <ListItemIcon>
          <DeleteIcon fontSize='small' />
        </ListItemIcon>
        <ListItemText>Delete</ListItemText>
      </MenuItem>,
      <Divider key='divider-2' />,
      <MenuItem key='download' onClick={() => confirm('Publish')}>
        <ListItemIcon>
          <DownloadIcon fontSize='small' />
        </ListItemIcon>
        <ListItemText>Download</ListItemText>
      </MenuItem>,
      ...(row.m_is === 'File'
        ? [
            <MenuItem key='raw' onClick={() => confirm('Transfer')}>
              <ListItemIcon></ListItemIcon>
              <ListItemText>View raw</ListItemText>
            </MenuItem>,
          ]
        : []),
    ],
    [],
  )

  const toolbarSelectActions = useCallback(() => {
    return (
      <>
        <IconButton onClick={() => confirm('Delete')} color='inherit'>
          <DownloadIcon />
        </IconButton>
        <IconButton onClick={() => confirm('Delete')} color='inherit'>
          <DeleteIcon />
        </IconButton>
      </>
    )
  }, [])

  return (
    <NomadTable
      paginationType='page'
      onRowClick={(data) => {
        if (typeof data.name === 'string') navigate(data.name)
      }}
      rowContextMenuItems={variant === 'page' ? rowContextMenuItems : undefined}
      toolbarCustomActions={() =>
        hasParent && (
          <Tooltip title='Go to parent directory'>
            <IconButton onClick={() => navigate('..')}>
              <ParentDirectoryIcon />
            </IconButton>
          </Tooltip>
        )
      }
      toolbarSelectActions={
        variant === 'page' ? toolbarSelectActions : undefined
      }
      {...nomadTableProps}
      columns={columns}
      data={tableData}
    />
  )
}
