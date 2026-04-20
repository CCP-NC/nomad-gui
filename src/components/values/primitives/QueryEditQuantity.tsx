import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  TextField,
  TextFieldProps,
  Tooltip,
} from '@mui/material'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import {useApp} from '../../../hooks/useApp'
import {
  SearchContext,
  useSearchContext,
} from '../../../legacy/components/search/SearchContext'
import SearchPage from '../../../legacy/components/search/SearchPage'
import {
  ClearIcon,
  ProjectIcon as NavigateIcon,
  SearchIcon,
} from '../../misc/icons'
import {ControlProps} from '../containers/ContainerProps'
import useProps from '../utils/useProps'
import PrimitiveProps from './PrimitiveProps'

export interface QueryEditQuantityValue {
  owner?: string
  query?: Record<string, unknown>
  pagination?: Record<string, unknown>
  filters?: Record<string, unknown>
  data?: unknown[]
}

export interface QueryEditQuantityProps
  extends PrimitiveProps<QueryEditQuantityValue | undefined>,
    ControlProps {
  storeInArchive?: boolean
  maxData?: number
  InputProps?: TextFieldProps['InputProps']
}

interface SearchDialogProps {
  open: boolean
  pageSize?: number
  onCancel: () => void
  onSave: (value: QueryEditQuantityValue) => void
}

function SearchDialog({
  open,
  pageSize,
  onCancel,
  onSave,
}: SearchDialogProps) {
  'use no memo'

  const {useFilters, useApiData, useResults} = useSearchContext()
  // We need to know which filters to extract. Legacy extracts all current filter values.
  // In our case, filters are dynamic. We can get them from the context.
  const {filterData} = useSearchContext()
  const filterNames = useMemo(() => Object.keys(filterData), [filterData])
  const filters = useFilters(filterNames)
  const apiData = useApiData()
  const {data: results, setPagination} = useResults()

  useEffect(() => {
    if (!open || !setPagination || !pageSize) return
    setPagination((previous: {page_size?: number}) => ({
      ...previous,
      page_size: pageSize,
    }))
  }, [open, pageSize, setPagination])

  const handleSave = useCallback(() => {
    // Collect the current state from the search context
    const owner = apiData?.response?.owner || 'visible'
    const query = apiData?.response?.query || {}
    const pagination = apiData?.response?.pagination || {}

    // Convert Sets back to Arrays for the archive
    const cleanedFilters: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(filters)) {
      if (value instanceof Set) {
        cleanedFilters[key] = Array.from(value)
      } else if (value !== undefined) {
        cleanedFilters[key] = value
      }
    }

    onSave({
      owner,
      query,
      pagination,
      filters: cleanedFilters,
      data: Array.isArray(results)
        ? results.map((entry) => {
            const resultEntry = entry as {
              entry_id?: string
              upload_id?: string
              mainfile?: string
            }
            return {
              entry_id: resultEntry.entry_id,
              upload_id: resultEntry.upload_id,
              mainfile: resultEntry.mainfile,
            }
          })
        : undefined,
    })
  }, [apiData, filters, results, onSave])

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth={false}
      PaperProps={{
        sx: {
          width: '95vw',
          height: '95vh',
          maxWidth: '1800px',
        },
      }}
    >
      <DialogContent sx={{p: 0, height: '100%', overflow: 'hidden'}}>
        <SearchPage />
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} color='secondary'>
          Cancel
        </Button>
        <Button onClick={handleSave} color='primary' variant='contained'>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default function QueryEditQuantity(props: QueryEditQuantityProps) {
  'use no memo'

  const {
    label,
    inputId,
    value,
    onChange,
    storeInArchive = false,
    maxData = 100,
    InputProps: inputProps,
  } = useProps<QueryEditQuantityProps>(props)
  const [dialogOpen, setDialogOpen] = useState(false)

  // Fetch the Entries app configuration to initialize the SearchContext correctly
  const {data: appData, isLoading: appLoading} = useApp('entries')

  const filters = useMemo(() => value?.filters || {}, [value])
  const searchRows = useMemo(
    () => ({
      ...(appData?.app.rows || {}),
      selection: {enabled: false},
      details: {enabled: false},
      actions: {enabled: false},
    }),
    [appData],
  )

  const handleClear = useCallback(() => {
    onChange?.(undefined)
  }, [onChange])

  const handleSave = useCallback(
    (newValue: QueryEditQuantityValue) => {
      const finalValue = {...newValue}
      if (!storeInArchive) {
        delete finalValue.data
      } else if (finalValue.data && maxData) {
        finalValue.data = finalValue.data.slice(0, maxData)
      }
      onChange?.(finalValue)
      setDialogOpen(false)
    },
    [onChange, storeInArchive, maxData],
  )

  const tags = useMemo(() => {
    const tags: string[] = []
    if (filters) {
      for (const [key, val] of Object.entries(filters)) {
        if (Array.isArray(val)) {
          val.forEach((v) => tags.push(`${key}:${v}`))
        } else if (val !== undefined) {
          tags.push(`${key}:${val}`)
        }
      }
    }
    return tags
  }, [filters])

  const resultsSummary = useMemo(() => {
    if (!value?.data) return 'no results'
    const count = value.data.length
    return `${count} result${count === 1 ? '' : 's'}`
  }, [value])

  const endAdornment = (
    <>
      {value && (
        <IconButton size='small' onClick={handleClear} title='Clear results'>
          <ClearIcon fontSize='small' />
        </IconButton>
      )}
      <IconButton
        size='small'
        onClick={() => setDialogOpen(true)}
        title='Search dialog'
        disabled={appLoading}
      >
        <SearchIcon fontSize='small' />
      </IconButton>
      {value && (
        <Tooltip title='Explore results (Not implemented)'>
          <IconButton size='small' disabled>
            <NavigateIcon fontSize='small' />
          </IconButton>
        </Tooltip>
      )}
    </>
  )

  return (
    <>
      <TextField
        fullWidth
        label={label}
        variant='filled'
        value=''
        placeholder={tags.length > 0 ? '' : resultsSummary}
        InputProps={{
          ...inputProps,
          readOnly: true,
          startAdornment: (
            <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5}}>
              {tags.map((tag) => (
                <Chip key={tag} label={tag} size='small' color='primary' />
              ))}
            </Box>
          ),
          endAdornment,
        }}
      />
      {dialogOpen && appData && (
        <SearchContext
          initialPagination={appData.app.pagination}
          initialColumns={appData.app.columns}
          initialRows={searchRows}
          initialMenu={appData.app.menu}
          initialSearchQuantities={appData.searchQuantities}
          initialSearchSyntaxes={appData.app.search_syntaxes}
          initialFilterValues={filters}
          id={`queryeditquantity-${inputId || label || 'query'}`}
        >
          <SearchDialog
            open={dialogOpen}
            pageSize={maxData || 100}
            onCancel={() => setDialogOpen(false)}
            onSave={handleSave}
          />
        </SearchContext>
      )}
    </>
  )
}
