/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import {
  MRT_Row,
  MRT_SortingState,
  useMaterialReactTable,
} from 'material-react-table'
import {MaterialReactTable} from 'material-react-table'
import {MouseEvent, useCallback, useMemo} from 'react'

import {PageActions} from '../../../components/page/PageActions'
import {getDefaultMRTOptions} from '../../../components/table/tableOptions'
import Query from '../../../legacy/components/search/Query'
import SearchBar from '../../../legacy/components/search/SearchBar'
import {useSearchContext} from '../../../legacy/components/search/SearchContext'
import {authorList, entryName, entryType} from '../../../legacy/utils'
import {EntryResponse} from '../../../models/graphResponseModels'
import {SectionSelectOptions} from '../../navigation/useSelect'
import {EntryOption, useReferenceSelectDialog} from './useReferenceSelectDialog'

export type SearchContextType = {
  useUpdateFilter: () => (filter: [string, unknown], mode?: string) => void
  useResults: () => {
    data: EntryResponse[]
    pagination: {
      total: number
      page: number
      page_size: number
      order_by?: string
      order?: 'asc' | 'desc'
    }
    setPagination: (pagination: {
      page_size?: number
      page?: number
      order_by?: string
      order?: 'asc' | 'desc'
    }) => void
  }
  useFilterValue: (name: string) => unknown
}

export function ReferenceSelectDialogContent({
  open,
  onSelect,
  initialPath,
  selectOptions,
  currentUploadId,
}: {
  open: boolean
  onSelect?: (selectedPath: string) => void
  initialPath: string
  selectOptions: SectionSelectOptions
  currentUploadId: string | undefined
}) {
  'use no memo'
  const searchContext = useSearchContext() as SearchContextType

  const {data: entries, pagination, setPagination} = searchContext.useResults()

  const visibility = searchContext.useFilterValue('visibility') as
    | string
    | undefined
  const uploadIdFilter = searchContext.useFilterValue('upload_id') as
    | Set<string>
    | undefined
  const publishedFilter = searchContext.useFilterValue('published') as
    | boolean
    | undefined
  const updateFilter = searchContext.useUpdateFilter()

  const tableData = useMemo(() => {
    return (entries || []).filter(
      (entry): entry is EntryOption => !!entry.entry_id && !!entry.upload_id,
    )
  }, [entries])

  const ownerFilter = useMemo(() => {
    if (
      uploadIdFilter &&
      currentUploadId &&
      Array.from(uploadIdFilter as Set<string>).includes(currentUploadId)
    )
      return 'upload'
    return visibility || 'visible'
  }, [visibility, uploadIdFilter, currentUploadId])

  const {
    expanded,
    setExpanded,
    selectedEntryId,
    selectedPath,
    setSelectedPath,
    visibleSections,
    selectedSectionsQuery,
    handleRowClick,
  } = useReferenceSelectDialog({
    initialPath,
    open,
    selectOptions,
  })

  const handleSortingChange = useCallback(
    (
      updater: MRT_SortingState | ((old: MRT_SortingState) => MRT_SortingState),
    ) => {
      const next =
        typeof updater === 'function'
          ? updater(
              pagination?.order_by
                ? [
                    {
                      id: pagination.order_by,
                      desc: pagination.order === 'desc',
                    },
                  ]
                : [],
            )
          : updater
      const sort = next[0]
      setPagination({
        ...pagination,
        order_by: sort?.id,
        order: sort?.desc ? 'desc' : 'asc',
      })
    },
    [pagination, setPagination],
  )

  const columns = useMemo(
    () => [
      {
        accessorKey: 'entry_name',
        header: 'Name',
        size: 320,
        Cell: ({row}: {row: MRT_Row<EntryOption>}) => (
          <Typography>
            {entryName(row.original) ||
              row.original.mainfile ||
              row.original.entry_id}
          </Typography>
        ),
      },
      {
        id: 'entry_type',
        accessorFn: (row: EntryOption) => entryType(row) || '',
        header: 'Entry Type',
        size: 220,
        Cell: ({row}: {row: MRT_Row<EntryOption>}) => (
          <Typography>{entryType(row.original) || ''}</Typography>
        ),
      },
      {
        id: 'authors',
        accessorFn: (row: EntryOption) => authorList(row) || '',
        header: 'Author',
        enableSorting: false,
        size: 220,
        Cell: ({row}: {row: MRT_Row<EntryOption>}) => (
          <Typography>{authorList(row.original) || ''}</Typography>
        ),
      },
      {
        accessorKey: 'upload_name',
        header: 'Upload Name',
        size: 320,
        Cell: ({row}: {row: MRT_Row<EntryOption>}) => (
          <Typography>
            {row.original.upload_name || row.original.upload_id}
          </Typography>
        ),
      },
    ],
    [],
  )

  const table = useMaterialReactTable({
    ...getDefaultMRTOptions<EntryOption>(),
    columns,
    data: tableData,
    enableColumnOrdering: false,
    enableRowActions: false,
    enableExpanding: true,
    enableGlobalFilter: false,
    enablePagination: false,
    manualSorting: true,
    layoutMode: 'grid',
    state: {
      isLoading: !entries && !pagination.total,
      expanded,
      sorting: pagination.order_by
        ? [{id: pagination.order_by, desc: pagination.order === 'desc'}]
        : [],
    },
    getRowId: (row) => row.entry_id,
    onExpandedChange: setExpanded,
    onSortingChange: handleSortingChange,
    muiTablePaperProps: {
      elevation: 0,
      sx: {
        borderRadius: 0,
        backgroundColor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      },
    },
    muiTableContainerProps: {
      sx: {
        flexGrow: 1,
        overflow: 'auto',
      },
    },
    muiTableHeadCellProps: {
      sx: {
        backgroundColor: 'background.paper',
        fontWeight: 600,
      },
    },
    muiTableBodyRowProps: ({row}) => ({
      onClick: () => {
        handleRowClick(row.original)
        setExpanded({[row.original.entry_id]: true})
      },
      sx: {
        cursor: 'pointer',
        backgroundColor: 'background.paper',
        '&:hover': {
          backgroundColor: 'action.hover',
        },
        '& .MuiTableCell-root': {
          backgroundColor: 'background.paper',
          color: 'text.primary',
        },
      },
    }),
    renderDetailPanel: ({row}) => {
      if (row.original.entry_id !== selectedEntryId) {
        return null
      }

      return (
        <Box sx={{px: 0, py: 0, backgroundColor: 'background.paper'}}>
          {selectedSectionsQuery.isPending ? (
            <Box sx={{px: 2, py: 1.5}}>
              <CircularProgress size={20} />
            </Box>
          ) : visibleSections.length ? (
            <List dense disablePadding sx={{width: '100%'}}>
              {visibleSections.map((section) => (
                <ListItemButton
                  key={section.path}
                  selected={selectedPath === section.route}
                  onClick={(event: MouseEvent<HTMLDivElement>) => {
                    event.stopPropagation()
                    setSelectedPath(section.route)
                    onSelect?.(section.route)
                  }}
                  sx={{
                    width: '100%',
                    borderRadius: 0,
                    px: 2,
                    py: 1,
                  }}
                >
                  <ListItemText primary={section.label} />
                </ListItemButton>
              ))}
            </List>
          ) : (
            <Typography
              variant='body2'
              color='text.secondary'
              sx={{px: 2, py: 1.5}}
            >
              No matching sections.
            </Typography>
          )}
        </Box>
      )
    },
    renderTopToolbarCustomActions: () => (
      <PageActions
        sx={{px: 1, mt: 0, mb: 0}}
        xs={{
          left: (
            <>
              {[
                {label: 'All', value: 'visible'},
                {label: 'Mine', value: 'user'},
                {
                  label: 'This project',
                  value: 'upload',
                  disabled: !currentUploadId,
                },
              ].map((item) => (
                <Button
                  key={item.value}
                  variant={
                    ownerFilter === item.value ? 'contained' : 'outlined'
                  }
                  size='small'
                  disabled={item.disabled}
                  onClick={() => {
                    if (item.value === 'upload' && currentUploadId) {
                      updateFilter(['visibility', undefined])
                      updateFilter(['upload_id', new Set([currentUploadId])])
                    } else {
                      updateFilter(['upload_id', undefined])
                      updateFilter(['visibility', item.value])
                    }
                    updateFilter(['custom_quantities', undefined])
                  }}
                  sx={{
                    textTransform: 'none',
                    px: 2,
                    fontWeight: 500,
                    boxShadow: 'none',
                    ...(ownerFilter === item.value
                      ? {
                          backgroundColor: 'primary.main',
                          color: 'white',
                          '&:hover': {
                            backgroundColor: 'primary.dark',
                            boxShadow: 'none',
                          },
                        }
                      : {
                          color: 'text.primary',
                          borderColor: 'divider',
                          backgroundColor: 'transparent',
                          '&:hover': {
                            borderColor: 'primary.main',
                            backgroundColor: 'rgba(42, 76, 223, 0.04)',
                          },
                        }),
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </>
          ),
          right: (
            <>
              <FormControlLabel
                control={
                  <Checkbox
                    size='small'
                    color='primary'
                    checked={publishedFilter !== false}
                    onChange={(event) => {
                      const checked = event.target.checked
                      const unpublished = publishedFilter !== true
                      if (checked) {
                        updateFilter([
                          'published',
                          unpublished ? undefined : true,
                        ])
                      } else if (unpublished) {
                        updateFilter(['published', false])
                      }
                    }}
                  />
                }
                label={<Typography variant='body2'>Published</Typography>}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    size='small'
                    color='primary'
                    checked={publishedFilter !== true}
                    onChange={(event) => {
                      const checked = event.target.checked
                      const published = publishedFilter !== false
                      if (checked) {
                        updateFilter([
                          'published',
                          published ? undefined : false,
                        ])
                      } else if (published) {
                        updateFilter(['published', true])
                      }
                    }}
                  />
                }
                label={<Typography variant='body2'>Unpublished</Typography>}
              />
            </>
          ),
        }}
      />
    ),
    renderBottomToolbar: () => (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 2,
          py: 1.5,
          borderTop: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
        }}
      >
        <Typography variant='body2' color='text.secondary'>
          {Math.min(entries?.length || 0, pagination?.total || 0)} of{' '}
          {pagination?.total || 0}
        </Typography>
        <Box sx={{display: 'flex', gap: 1}}>
          <Button
            size='small'
            title='Previous page'
            disabled={(pagination?.page || 1) <= 1}
            onClick={() =>
              setPagination({
                ...pagination,
                page: Math.max(1, (pagination?.page || 1) - 1),
              })
            }
          >
            Previous
          </Button>
          <Button
            size='small'
            title='Next page'
            disabled={
              (pagination?.page || 1) >=
              (pagination?.total || 0) / (pagination?.page_size || 10)
            }
            onClick={() =>
              setPagination({
                ...pagination,
                page: (pagination?.page || 1) + 1,
              })
            }
          >
            Next
          </Button>
        </Box>
      </Box>
    ),
  })

  return (
    <>
      <Stack spacing={2} sx={{p: 2.5, pb: 1, flexShrink: 0}}>
        <Box sx={{maxWidth: '100%'}}>
          <SearchBar />
          <Query />
        </Box>
      </Stack>
      <Paper
        variant='outlined'
        sx={{
          borderRadius: 1,
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          flexShrink: 0,
          minHeight: '400px',
          overflow: 'hidden',
          mb: 2.5,
          mx: 2.5,
        }}
      >
        <MaterialReactTable table={table} />
      </Paper>
    </>
  )
}
