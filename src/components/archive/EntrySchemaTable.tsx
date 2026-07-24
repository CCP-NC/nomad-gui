import {Box, IconButton, Tooltip, useMediaQuery, useTheme} from '@mui/material'
import {
  MRT_ColumnDef,
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {
  type EntrySchema,
  type EntrySchemaOwnerFilter,
} from '../../hooks/useEntrySchemas'
import FilterChip from '../misc/FilterChip'
import SearchField from '../misc/SearchField'
import {InfoIcon, PinIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import {PinnedSchemaProps} from '../schemas/PinnedSchema'
import {getDefaultMRTOptions} from '../table/tableOptions'
import {useUserStorageEnabled} from '../userStorage/useUserStorage'
import {SchemaDrawerProvider, useSchemaDrawer} from './SchemaDrawerContext'

export type EntrySchemaTableProps = {
  schemas: Array<EntrySchema>
  pinnedSchemas?: PinnedSchemaProps[]
  togglePinnedSchema?: (schema: PinnedSchemaProps) => void
  onSelect?: (schema: EntrySchema) => void
  selectedSchemaId?: string
  hideSource?: boolean
  ownerFilter?: EntrySchemaOwnerFilter
  onOwnerFilterChange?: (value: EntrySchemaOwnerFilter) => void
  searchQuery?: string
  onSearchQueryChange?: (value: string) => void
  isLoading?: boolean
}

function EntrySchemaTableContent({
  schemas,
  pinnedSchemas,
  togglePinnedSchema,
  onSelect,
  hideSource,
  ownerFilter = 'user',
  onOwnerFilterChange,
  searchQuery = '',
  onSearchQueryChange,
  isLoading,
}: EntrySchemaTableProps) {
  const schemaDrawer = useSchemaDrawer()
  const storageEnabled = useUserStorageEnabled()
  const theme = useTheme()
  const isBelowLg = useMediaQuery(theme.breakpoints.down('lg'))
  const defaultMRTOptions = getDefaultMRTOptions<EntrySchema>()
  const columnHelper = useMemo(() => createMRTColumnHelper<EntrySchema>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {header: 'Name', size: 100, grow: 3}),
      ...(!hideSource
        ? [
            columnHelper.accessor('sourceLabel', {
              header: 'Source',
              size: 80,
              grow: 1,
            }) as unknown as MRT_ColumnDef<EntrySchema, string>,
          ]
        : []),
      columnHelper.accessor('description', {header: 'Description', grow: 7}),
    ],
    [columnHelper, hideSource],
  )

  const state = useMemo<Partial<MRT_TableState<EntrySchema>>>(
    () => ({
      isLoading,
    }),
    [isLoading],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: schemas,
    initialState: {
      columnPinning: {right: ['mrt-row-actions']},
      pagination: {pageIndex: 0, pageSize: 10},
      density: 'compact',
      sorting: [{id: 'name', desc: false}],
    },
    state,
    getRowId: (row) => row.id,
    enableRowActions: true,
    positionActionsColumn: 'last',
    positionGlobalFilter: 'none',
    displayColumnDefOptions: {
      'mrt-row-actions': {
        header: '',
        grow: 0,
        size: 90,
        minSize: 90,
        maxSize: 90,
      },
    },
    renderTopToolbarCustomActions: () => {
      const searchField = (
        <SearchField
          placeholder='Search schemas'
          value={searchQuery}
          onChange={(event) => onSearchQueryChange?.(event.target.value)}
          onClear={() => onSearchQueryChange?.('')}
          fullWidth={!isBelowLg ? false : undefined}
          sx={!isBelowLg ? {flexGrow: 1, maxWidth: 320} : undefined}
        />
      )

      if (hideSource) {
        return <PageActions disableMargin xs={{left: searchField}} />
      }

      const filterChips = (
        <Box sx={{display: 'flex', gap: 1, alignItems: 'center'}}>
          <FilterChip
            label='This upload'
            selected={ownerFilter === 'upload'}
            onClick={() => onOwnerFilterChange?.('upload')}
          />
          <FilterChip
            label='Owned'
            selected={ownerFilter === 'user'}
            onClick={() => onOwnerFilterChange?.('user')}
          />
          <FilterChip
            label='All'
            selected={ownerFilter === 'visible'}
            onClick={() => onOwnerFilterChange?.('visible')}
          />
        </Box>
      )

      return (
        <PageActions
          disableMargin
          xs={{
            left: (
              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                {searchField}
                {filterChips}
              </Box>
            ),
          }}
        />
      )
    },
    localization: {
      noRecordsToDisplay: hideSource
        ? 'No built-in schemas found.'
        : 'No custom schemas found.',
    },
    renderRowActions: ({row}) => {
      const isPinned = pinnedSchemas?.find((schema) => schema.id === row.id)
      return (
        <Box sx={{display: 'flex', alignItems: 'center'}}>
          <Tooltip title='Preview schema'>
            <IconButton
              size='small'
              aria-label='preview'
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation()
                schemaDrawer?.openSchemaDrawer(row.original.section)
              }}
            >
              <InfoIcon />
            </IconButton>
          </Tooltip>
          <Tooltip
            title={
              storageEnabled
                ? isPinned
                  ? 'Unpin schema'
                  : 'Pin schema'
                : 'Sign in to pin schemas'
            }
          >
            <span>
              <IconButton
                size='small'
                aria-label='pin'
                disabled={!storageEnabled}
                color={isPinned ? 'primary' : 'default'}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation()
                  togglePinnedSchema?.({id: row.id, title: row.original.name})
                }}
              >
                <PinIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      )
    },
    muiTableBodyRowProps: ({row}) => ({
      onClick: () => {
        onSelect?.(row.original)
      },
      sx: {cursor: 'pointer'},
    }),
  })

  return <MaterialReactTable table={table} />
}

function EntrySchemaTable(props: EntrySchemaTableProps) {
  return (
    <SchemaDrawerProvider sx={{zIndex: (theme) => theme.zIndex.modal + 1}}>
      <EntrySchemaTableContent {...props} />
    </SchemaDrawerProvider>
  )
}

export default EntrySchemaTable
