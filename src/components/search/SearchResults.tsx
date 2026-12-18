import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  PaperProps,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import {isEmpty} from 'lodash'
import {MRT_Cell, MRT_Row} from 'material-react-table'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import useEntryServerLayoutPrefetch from '../../hooks/useEntryServerLayoutPrefetch'
import EntryDownloadButton from '../../legacy/components/entry/EntryDownloadButton'
import {filterOptions} from '../../legacy/utils'
import {Column} from '../../models/configModels'
import {EntryResponse} from '../../models/graphResponseModels'
import {ScienceIcon, TableRowsIcon, TuneIcon} from '../misc/icons'
import {IncludedChip} from '../project/IncludedChip'
import ControlledDataTable, {
  ColumnDef,
  Pagination,
} from '../table/ControlledDataTable'
import TableText from '../table/TableText'
import {getDefaultMRTOptions} from '../table/tableOptions'
import {RowLink} from '../table/useRowNavigation'
import ActionNorth from './ActionNorth'
import ActionURL from './ActionURL'
import {useSearchContext} from './SearchContext'
import {NmrIsotopeSettingsDialog} from './nmr/NmrIsotopeSettingsDialog'
import {NmrSitesTable, extractMatchedSites} from './nmr/NmrSitesTable'
import {NmrIsotopeProvider, useNmrIsotopes} from './nmr/nmrIsotopes'
import {NMR_SITES_PATH} from './nmr/nmrSiteMatcher'
import {getSearchResultRowLink} from './searchResultNavigation'

type ColumnDefinition = Column & {
  sortable?: boolean
  size?: number
  minSize?: number
  maxSize?: number
  render?: (data: EntryResponse) => React.ReactNode
}

type ActionURLDefinition = {
  type: 'url'
  path: string
  description?: string
  icon?: string
}

type ActionNorthDefinition = {
  type: 'north'
  tool_name: string
  filepath: string
  description?: string
  icon?: string
}

type ActionDefinition = ActionURLDefinition | ActionNorthDefinition

type SearchContextType = {
  columns?: ColumnDefinition[]
  resource?: string
  rows?: {
    selection?: {
      enabled: boolean
    }
    actions?: {
      enabled: boolean
      items?: ActionDefinition[]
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
    loading?: boolean
  }
  useApiQuery: () => Record<string, unknown>
  useQuery?: () => Record<string, unknown>
  filterData?: Record<string, unknown>
  useSearchError: () => string | undefined
}

export type SearchResultsProps = {
  noAction?: boolean
  PaperProps?: PaperProps
  onSelectedChanged?: (selected: Set<string> | 'all') => void
  title?: string
  /**
   * Overrides the link that a result row navigates to. By default rows link
   * relatively, which only resolves correctly when the search is rendered on a
   * route that has the entries as its children.
   */
  getRowLink?: (row: EntryResponse) => RowLink | undefined
  /**
   * Returns why a result row is disabled, or undefined if it is enabled.
   * Disabled rows cannot be opened and show the reason as a tooltip on hover.
   */
  getRowDisabledReason?: (row: EntryResponse) => string | undefined
  'data-testid'?: string
  projectId?: string
  /** Whether to show a column marking entries included from other projects. */
  showIncluded?: boolean
}

const defaultMRTOptions = getDefaultMRTOptions<EntryResponse>()

const SearchResultsInner = React.memo<SearchResultsProps>(
  ({
    noAction = false,
    onSelectedChanged,
    title,
    getRowLink: getRowLinkOverride,
    getRowDisabledReason,
    'data-testid': testID = 'search-results',
    PaperProps,
    projectId,
    showIncluded,
  }) => {
    'use no memo'

    const {
      columns,
      rows,
      filterData,
      useResults,
      useApiQuery,
      useQuery = () => undefined,
      useSearchError,
    } = useSearchContext() as SearchContextType
    const {data, pagination, setPagination, loading = false} = useResults()
    const {cancelEntryPrefetch, prefetchEntry} = useEntryServerLayoutPrefetch()
    const apiQuery = useApiQuery()
    const guiQuery = useQuery()
    const searchError = useSearchError()
    const [selected, setSelected] = useState<Set<string> | 'all'>(new Set())
    const [viewMode, setViewMode] = useState<'entries' | 'sites'>('entries')
    const [isotopeDialogOpen, setIsotopeDialogOpen] = useState(false)
    const {overrides: isotopeOverrides, getSelectedIsotope} = useNmrIsotopes()
    const hasNmrSites = Boolean(filterData?.[NMR_SITES_PATH])

    const columnVisibility = useMemo(
      () =>
        columns?.reduce<Record<string, boolean>>((acc, column) => {
          if (column.search_quantity) {
            acc[column.search_quantity] = !!column.selected
          }
          return acc
        }, {}) || {},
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
      return {'entry_id:any': [...selected]}
    }, [selected, apiQuery])

    const getRowLink = useCallback(
      (row: EntryResponse) =>
        getRowLinkOverride
          ? getRowLinkOverride(row)
          : getSearchResultRowLink(row.entry_id),
      [getRowLinkOverride],
    )

    const isDisabledRow = useCallback(
      (row: EntryResponse) => !!getRowDisabledReason?.(row),
      [getRowDisabledReason],
    )

    // `items` is the current format, the `options` dict (with include/exclude)
    // is deprecated but still supported.
    const actionDefinitions = useMemo(
      (): Record<string, ActionDefinition> =>
        rows?.actions?.items
          ? Object.fromEntries(rows.actions.items.entries())
          : filterOptions(rows?.actions),
      [rows?.actions],
    )

    const handlePaginationChange = useCallback(
      (update: Partial<Pagination>) => {
        const requestedCursor = update.page_after_value
        if (
          requestedCursor !== undefined &&
          (loading || requestedCursor === pagination.page_after_value)
        ) {
          return
        }
        setPagination({...pagination, ...update})
      },
      [setPagination, pagination, loading],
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

      const baseColumns = columns.map((column): ColumnDef<EntryResponse> => {
        const accessorKey = column.search_quantity
        const isNested = accessorKey?.includes('.')
        return {
          id: column.search_quantity,
          ...(isNested
            ? {
                accessorFn: (row: EntryResponse) => {
                  if (!accessorKey) return undefined

                  return accessorKey.split('.').reduce((acc: unknown, part) => {
                    if (part.includes('[*]')) {
                      const arrayKey = part.replace('[*]', '')
                      return Array.isArray(
                        (acc as Record<string, unknown>)?.[arrayKey],
                      )
                        ? (
                            (acc as Record<string, unknown>)[arrayKey] as Array<
                              Record<string, unknown>
                            >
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
          header: column.label || column.title || column.search_quantity || '',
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
              <TableText value={String(value)} />
            ) : null
          },
          enableSorting: column.sortable !== false,
        }
      })

      if (showIncluded) {
        baseColumns.push({
          id: 'included',
          header: 'Included',
          size: 100,
          grow: false,
          align: 'center',
          Cell: ({row}: {row: MRT_Row<EntryResponse>}) =>
            row.original.upload_id != projectId && <IncludedChip />,
        } as ColumnDef<EntryResponse>)
      }

      if (rows?.actions?.enabled && Object.keys(actionDefinitions).length > 0) {
        baseColumns.push({
          id: 'actions',
          header: 'Actions',
          size: 120,
          grow: false,
          align: 'right',
          Cell: ({row}: {row: MRT_Row<EntryResponse>}) => (
            <Box
              sx={{
                display: 'flex',
                gap: 0.5,
                justifyContent: 'flex-end',
                width: '100%',
              }}
            >
              {Object.entries(actionDefinitions).map(([key, action]) => {
                if (action.type === 'north') {
                  return (
                    <ActionNorth<EntryResponse>
                      key={key}
                      action={action}
                      data={row.original}
                    />
                  )
                }
                if (action.type === 'url') {
                  return (
                    <ActionURL<EntryResponse>
                      key={key}
                      action={action}
                      data={row.original}
                    />
                  )
                }
                return null
              })}
            </Box>
          ),
          enableSorting: false,
        } as ColumnDef<EntryResponse>)
      }

      return baseColumns
    }, [
      columns,
      rows?.actions?.enabled,
      actionDefinitions,
      showIncluded,
      projectId,
    ])

    const toolbarSelectActions = useCallback(() => {
      if (!noAction) {
        // @ts-expect-error imported from legacy js without type declaration
        return <EntryDownloadButton tooltip='Download files' query={query} />
      }
    }, [query, noAction])

    const matchedSitesInfo = useMemo(() => {
      if (!hasNmrSites) return {rows: [], groupCount: 0, elements: []}
      return extractMatchedSites(
        data || [],
        guiQuery?.[NMR_SITES_PATH],
        getSelectedIsotope,
        getRowLink,
      )
    }, [hasNmrSites, data, guiQuery, getSelectedIsotope, getRowLink])

    if (!columns || isEmpty(columns)) {
      return (
        <Alert severity='warning'>
          No search columns defined within this search context. Ensure that all
          GUI artifacts are created.
        </Alert>
      )
    }

    if (searchError) {
      return (
        <Paper data-testid={testID} sx={{p: 3}}>
          <Alert severity='error' data-testid='search-error'>
            {searchError}
          </Alert>
        </Paper>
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
        {hasNmrSites && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              px: 2,
              py: 1,
              borderBottom: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.default',
            }}
          >
            <ToggleButtonGroup
              size='small'
              exclusive
              value={viewMode}
              onChange={(_, next) => {
                if (next) setViewMode(next)
              }}
              aria-label='Search results view mode'
            >
              <ToggleButton value='entries'>
                <TableRowsIcon fontSize='small' sx={{mr: 0.75}} />
                Entries ({pagination?.total ?? (data?.length || 0)})
              </ToggleButton>
              <ToggleButton value='sites'>
                <ScienceIcon fontSize='small' sx={{mr: 0.75}} />
                Matched Sites ({matchedSitesInfo.rows.length})
              </ToggleButton>
            </ToggleButtonGroup>

            <Button
              size='small'
              variant='outlined'
              startIcon={<TuneIcon />}
              onClick={() => setIsotopeDialogOpen(true)}
            >
              Isotopes
              {Object.keys(isotopeOverrides).length > 0
                ? ` (${Object.keys(isotopeOverrides).length})`
                : ''}
            </Button>
          </Box>
        )}

        {hasNmrSites && viewMode === 'sites' ? (
          <NmrSitesTable
            rows={matchedSitesInfo.rows}
            groupCount={matchedSitesInfo.groupCount}
            onOpenIsotopeSettings={() => setIsotopeDialogOpen(true)}
          />
        ) : (
          <ControlledDataTable<EntryResponse>
            {...defaultMRTOptions}
            columns={tableColumns}
            data={data || []}
            pagination={pagination}
            paginationLoading={loading}
            onPaginationChange={handlePaginationChange}
            onSelectedChange={handleSelectionChange}
            paginationType='page'
            paginationAPIType='cursor'
            getRowLink={getRowLink}
            isDisabledRow={isDisabledRow}
            getRowTooltip={getRowDisabledReason}
            getRowLinkLabel={(row) => `Open entry ${row.entry_id}`}
            onRowHover={(row) => prefetchEntry(row.entry_id as string)}
            onRowHoverEnd={(row) => cancelEntryPrefetch(row.entry_id as string)}
            onRowFocus={(row) => prefetchEntry(row.entry_id as string)}
            onRowBlur={(row) => cancelEntryPrefetch(row.entry_id as string)}
            getRowId={(row) => row.entry_id as string}
            entityLabel={title || 'result'}
            stackedToolbarContent={false}
            enableColumnPinning={true}
            toolbarSelectActions={
              rows?.selection?.enabled ? toolbarSelectActions : undefined
            }
            initialState={{
              density: 'compact',
              columnVisibility,
              columnPinning: {right: ['actions']},
              sorting: pagination?.order_by
                ? [{id: pagination.order_by, desc: pagination.order === 'desc'}]
                : [],
            }}
          />
        )}

        {hasNmrSites && (
          <NmrIsotopeSettingsDialog
            open={isotopeDialogOpen}
            onClose={() => setIsotopeDialogOpen(false)}
            activeElements={matchedSitesInfo.elements}
          />
        )}
      </Paper>
    )
  },
)

SearchResultsInner.displayName = 'SearchResultsInner'

export const SearchResults = React.memo<SearchResultsProps>((props) => (
  <NmrIsotopeProvider>
    <SearchResultsInner {...props} />
  </NmrIsotopeProvider>
))

SearchResults.displayName = 'SearchResults'
