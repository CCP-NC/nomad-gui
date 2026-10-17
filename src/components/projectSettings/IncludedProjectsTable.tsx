import {IconButton, useMediaQuery, useTheme} from '@mui/material'
import {
  MRT_Row,
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useCallback, useMemo} from 'react'

import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import SearchField from '../misc/SearchField'
import {DeleteIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import {getDefaultMRTOptions} from '../table/tableOptions'
import CopyToClipboardAction from '../values/actions/CopyToClipboardAction'
import Value from '../values/containers/Value'
import Id from '../values/primitives/Id'

export interface ExtraProjectsRow {
  id: string
  name: string
  entries: number
}

export type ExtraProjectTableProps = {
  includedProjects: ProjectResponse[]
  onChange: (newValue: ProjectResponse[]) => void
}

export default function ExtraProjectsTable({
  includedProjects: extraProjects,
  onChange,
}: ExtraProjectTableProps) {
  const theme = useTheme()
  const isBelowLg = useMediaQuery(theme.breakpoints.down('lg'))
  const data: ExtraProjectsRow[] = useMemo(() => {
    return extraProjects.map((p) => ({
      id: p.upload_id ?? crypto.randomUUID(),
      name: p.upload_name ?? '',
      entries: typeof p.entries === 'number' ? p.entries : 0, // FIXME types
    }))
  }, [extraProjects])

  const handleRemoveExtraProject = useCallback(
    (id?: string) => {
      onChange(extraProjects.filter((sub) => sub.upload_id !== id))
    },
    [extraProjects, onChange],
  )

  const columnHelper = createMRTColumnHelper<ExtraProjectsRow>()

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Name',
        Cell: ({cell}) => cell.getValue<string>() || <i>Unnamed Project</i>,
      }),
      columnHelper.accessor('id', {
        header: 'ID',
        Cell: ({cell}) => (
          <Value value={cell.getValue<string>()} fullWidth>
            <Id abbreviated />
            <CopyToClipboardAction />
          </Value>
        ),
      }),
      columnHelper.accessor('entries', {
        header: 'Entries',
      }),
      {
        id: 'actions',
        header: '',
        size: 60,
        enableColumnFilter: false,
        enableSorting: false,
        enableHiding: false,
        Cell: ({row}: {row: MRT_Row<ExtraProjectsRow>}) => {
          const id = row.original.id
          const handleDelete = () => {
            handleRemoveExtraProject(id)
          }
          return (
            <IconButton
              onClick={handleDelete}
              aria-label={`Remove included project ${row.original.name}`}
              data-testid={`delete-${id}`}
            >
              <DeleteIcon />
            </IconButton>
          )
        },
      },
    ],
    [columnHelper, handleRemoveExtraProject],
  )

  const defaultMRTOptions = getDefaultMRTOptions<ExtraProjectsRow>()

  const initialState = useMemo<Partial<MRT_TableState<ExtraProjectsRow>>>(
    () => ({
      density: 'compact',
      pagination: {pageIndex: 0, pageSize: 25},
    }),
    [],
  )

  const table = useMaterialReactTable<ExtraProjectsRow>({
    ...defaultMRTOptions,
    columns,
    data,
    initialState,
    enableEditing: false,
    enableColumnOrdering: false,
    enableStickyHeader: true,
    enableStickyFooter: false,
    enableColumnActions: false,
    enableFullScreenToggle: false,
    enableRowNumbers: false,
    positionGlobalFilter: 'none',
    renderTopToolbarCustomActions: ({table}) => {
      const globalFilter = (table.getState().globalFilter as string) ?? ''
      const searchField = (
        <SearchField
          placeholder='Filter included projects'
          value={globalFilter}
          onChange={(event) => table.setGlobalFilter(event.target.value)}
          onClear={() => table.setGlobalFilter('')}
          fullWidth={!isBelowLg ? false : undefined}
          sx={!isBelowLg ? {flexGrow: 1, maxWidth: 320} : undefined}
        />
      )
      return <PageActions disableMargin xs={{left: searchField}} />
    },
    localization: {
      noRecordsToDisplay: 'No extra projects have been added.',
    },
  })

  return <MaterialReactTable table={table} />
}
