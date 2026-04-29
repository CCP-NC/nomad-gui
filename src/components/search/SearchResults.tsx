import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  PaperProps,
  Typography,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {isEmpty} from 'lodash'
import {MRT_Cell, MRT_Row} from 'material-react-table'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import EntryDownloadButton from '../../legacy/components/entry/EntryDownloadButton'
import {filterOptions} from '../../legacy/utils'
import {Column} from '../../models/configModels'
import {EntryResponse} from '../../models/graphResponseModels'
import ControlledDataTable, {
  ColumnDef,
  Pagination,
} from '../table/ControlledDataTable'
import {getDefaultMRTOptions} from '../table/tableOptions'
import Text from '../values/primitives/Text'
import ActionURL from './ActionURL'
import {useSearchContext} from './SearchContext'

type ColumnDefinition = Column & {
  sortable?: boolean
  size?: number
  minSize?: number
  maxSize?: number
  render?: (data: EntryResponse) => React.ReactNode
}

type ActionDefinition = {
  type: string
  path: string
  description?: string
}

type SearchContextType = {
  columns?: ColumnDefinition[]
  resource?: string
  rows?: {
    selection?: {
      enabled: boolean
    }
    actions?: {
      enabled: boolean
    }
    details?: {
      enabled: boolean
      render?: (data: EntryResponse) => React.ReactNode
    }
  }
  useResults: () => {
    data: EntryResponse[]
    pagination: Pagination
    setPagination: (pagination: Pagination) => void
  }
  useApiQuery: () => Record<string, unknown>
}

export type SearchResultsProps = {
  noAction?: boolean
  PaperProps?: PaperProps
  onSelectedChanged?: (selected: Set<string> | 'all') => void
  title?: string
  'data-testid'?: string
}

const defaultMRTOptions = getDefaultMRTOptions<EntryResponse>()

export const SearchResults = React.memo<SearchResultsProps>(
  ({
    noAction = false,
    onSelectedChanged,
    title,
    'data-testid': testID = 'search-results',
    PaperProps,
  }) => {
    'use no memo'

    const navigate = useNavigate()
    const {columns, rows, useResults, useApiQuery} =
      useSearchContext() as SearchContextType
    const {data, pagination, setPagination} = useResults()
    const apiQuery = useApiQuery()
    const [selected, setSelected] = useState<Set<string> | 'all'>(new Set())

    const shownColumns = useMemo(
      () =>
        columns
          ?.filter((column) => column.selected)
          .map((column) => column.search_quantity) || [],
      [columns],
    )

    useEffect(() => {
      if (onSelectedChanged) {
        onSelectedChanged(selected)
      }
    }, [onSelectedChanged, selected])

    useEffect(() => {
      setSelected(new Set([]))
    }, [])

    const query = useMemo(() => {
      if (selected === 'all') {
        return apiQuery
      }
      return {entry_id: [...selected]}
    }, [selected, apiQuery])

    const handleRowClick = useCallback(
      (row: EntryResponse) => {
        navigate({to: row.entry_id})
      },
      [navigate],
    )

    const actionDefinitions = useMemo(
      () => filterOptions(rows?.actions) as Record<string, ActionDefinition>,
      [rows?.actions],
    )

    const handlePaginationChange = useCallback(
      (update: Partial<Pagination>) => {
        setPagination({...pagination, ...update})
      },
      [setPagination, pagination],
    )

    const handleSelectionChange = useCallback(
      (selectedRows: EntryResponse[] | 'all') => {
        if (selectedRows == 'all') {
          setSelected('all')
        } else {
          setSelected(
            new Set(selectedRows.map((entry) => entry.entry_id as string)),
          )
        }
      },
      [],
    )

    const tableColumns = useMemo((): ColumnDef<EntryResponse>[] => {
      if (!columns) return []

      const baseColumns = columns
        .filter((column) => shownColumns.includes(column.search_quantity))
        .map((column): ColumnDef<EntryResponse> => {
          const accessorKey = column.search_quantity
          const isNested = accessorKey?.includes('.')
          return {
            id: column.search_quantity,
            ...(isNested
              ? {
                  accessorFn: (row: EntryResponse) => {
                    if (!accessorKey) return undefined

                    return accessorKey
                      .split('.')
                      .reduce((acc: unknown, part) => {
                        if (part.includes('[*]')) {
                          const arrayKey = part.replace('[*]', '')
                          return Array.isArray(
                            (acc as Record<string, unknown>)?.[arrayKey],
                          )
                            ? (
                                (acc as Record<string, unknown>)[
                                  arrayKey
                                ] as Array<Record<string, unknown>>
                              )?.[0]
                            : undefined
                        }
                        if (acc && typeof acc === 'object' && part in acc) {
                          return (acc as Record<string, unknown>)[part]
                        }
                        return undefined
                      }, row)
                  },
                }
              : {
                  accessorKey: accessorKey,
                }),
            header:
              column.label || column.title || column.search_quantity || '',
            size: column.size || 150,
            minSize: column.minSize || 50,
            maxSize: column.maxSize || 250,
            grow: !column.size,
            Cell: ({
              cell,
              row,
            }: {
              cell: MRT_Cell<EntryResponse>
              row: MRT_Row<EntryResponse>
            }) => {
              if (column.render) {
                return column.render(row.original)
              }
              const value = cell.getValue()
              return value !== null && value !== undefined ? (
                <Text value={String(value)} />
              ) : null
            },
            enableSorting: column.sortable !== false,
          }
        })

      if (rows?.actions?.enabled && Object.keys(actionDefinitions).length > 0) {
        baseColumns.push({
          id: 'actions',
          header: 'Actions',
          size: 120,
          grow: false,
          center: true,
          Cell: ({row}: {row: MRT_Row<EntryResponse>}) => (
            <Box sx={{display: 'flex', gap: 0.5, justifyContent: 'center'}}>
              {Object.entries(actionDefinitions).map(([key, action]) => (
                <ActionURL<EntryResponse>
                  key={key}
                  action={action}
                  data={row.original}
                />
              ))}
            </Box>
          ),
          enableSorting: false,
        } as ColumnDef<EntryResponse>)
      }

      return baseColumns
    }, [columns, shownColumns, rows?.actions?.enabled, actionDefinitions])

    const toolbarSelectActions = useCallback(() => {
      if (!noAction) {
        // @ts-expect-error imported from legacy js without type declaration
        return <EntryDownloadButton tooltip='Download files' query={query} />
      }
    }, [query, noAction])

    if (!columns || isEmpty(columns)) {
      return (
        <Alert severity='warning'>
          No search columns defined within this search context. Ensure that all
          GUI artifacts are created.
        </Alert>
      )
    }

    if (pagination?.total === 0) {
      return (
        <Paper data-testid={testID} sx={{p: 3, textAlign: 'center'}}>
          <Typography>no results</Typography>
        </Paper>
      )
    }

    if (!pagination?.total && !data) {
      return (
        <Paper data-testid={testID} sx={{p: 3, textAlign: 'center'}}>
          <Box display='flex' justifyContent='center' alignItems='center'>
            <CircularProgress />
            <Typography sx={{ml: 2}}>searching ...</Typography>
          </Box>
        </Paper>
      )
    }

    return (
      <Paper data-testid={testID} sx={{overflow: 'hidden'}} {...PaperProps}>
        <ControlledDataTable<EntryResponse>
          {...defaultMRTOptions}
          columns={tableColumns}
          data={data || []}
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
          onSelectedChange={handleSelectionChange}
          paginationType='page'
          paginationAPIType='cursor'
          onRowClick={handleRowClick}
          getRowId={(row) => row.entry_id as string}
          entityLabel={title || 'result'}
          stackedToolbarContent={false}
          toolbarSelectActions={
            rows?.selection?.enabled ? toolbarSelectActions : undefined
          }
          initialState={{
            density: 'compact',
            sorting: pagination?.order_by
              ? [{id: pagination.order_by, desc: pagination.order === 'desc'}]
              : [],
          }}
        />
      </Paper>
    )
  },
)

SearchResults.displayName = 'SearchResults'
