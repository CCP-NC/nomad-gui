import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControl,
  FormLabel,
  Grid,
  InputAdornment,
  Tab,
  Tabs,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {memo, useCallback, useEffect, useMemo, useState} from 'react'

import {useCreateEntry} from '../../hooks/useCreateEntry'
import {
  EntrySchema,
  EntrySchemaCategoryFilter,
  EntrySchemaOwnerFilter,
  useBuiltinEntrySchemas,
  useUploadedEntrySchemas,
} from '../../hooks/useEntrySchemas'
import {ItemFilters, useFilteredItems} from '../../hooks/useFilteredItems'
import {validateFilePath} from '../../utils/filePaths'
import {compareEntrySchemaCategoryIds} from '../../utils/metainfo'
import ConfirmDialogTitle from '../dialogs/ConfirmDialogTitle'
import {RecentItemProps} from '../navigation/RecentItems'
import {reorderableListItemHeight} from '../navigation/common'
import {PageActions} from '../page/PageActions'
import PinnedSchema, {PinnedSchemaProps} from '../schemas/PinnedSchema'
import PinnedSchemas from '../schemas/PinnedSchemas'
import RecentSchemas from '../schemas/RecentSchemas'
import {useSnackbar} from '../snackbar/useSnackbar'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import useUserStorageRecent from '../userStorage/useUserStorageRecent'
import Value from '../values/containers/Value'
import Text from '../values/primitives/Text'
import EntrySchemaList from './EntrySchemaList'

const getSchemaSearchTexts = (schema: EntrySchema) => [
  schema.name,
  schema.description,
]

export interface CreateEntryDialogProps {
  open: boolean
  onClose: () => void
  projectId: string
  path?: string
}

type SchemaTab = 'builtin' | 'uploaded'

const CreateEntryDialog = memo(function CreateEntryDialog({
  open,
  onClose,
  projectId,
  path,
}: CreateEntryDialogProps) {
  const [ownerFilter, setOwnerFilter] =
    useState<EntrySchemaOwnerFilter>('upload')
  const [categoryFilter, setCategoryFilter] =
    useState<EntrySchemaCategoryFilter>('all')
  const [activeSchemaTab, setActiveSchemaTab] = useState<SchemaTab>('builtin')
  const [schemaSearchQuery, setSchemaSearchQuery] = useState('')
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('')

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(schemaSearchQuery)
    }, 500)
    return () => clearTimeout(handler)
  }, [schemaSearchQuery])

  const {data: builtinSchemas = []} = useBuiltinEntrySchemas()
  const {
    data: uploadedSchemas = [],
    total: uploadedSchemasTotal = 0,
    isLoading: isUploadedLoading,
    isError: isUploadedError,
    error: uploadedSchemasError,
  } = useUploadedEntrySchemas(ownerFilter, debouncedSearchQuery, {
    enabled: open && activeSchemaTab === 'uploaded',
    uploadId: projectId,
  })

  const allEntrySchemas = useMemo(
    () => [...builtinSchemas, ...uploadedSchemas],
    [builtinSchemas, uploadedSchemas],
  )

  const isBuiltInTab = activeSchemaTab === 'builtin'

  const categoryOptions = useMemo(() => {
    const labelsById = new Map<string, string>()
    for (const schema of builtinSchemas) {
      const id = schema.categoryId || 'Other'
      if (!labelsById.has(id)) {
        labelsById.set(id, schema.categoryLabel || 'Other')
      }
    }
    return [...labelsById.entries()]
      .map(([id, label]) => ({id, label}))
      .sort((left, right) => compareEntrySchemaCategoryIds(left.id, right.id))
  }, [builtinSchemas])

  const builtinFilters = useMemo(() => {
    const filters: ItemFilters<EntrySchema> = {}
    if (categoryFilter !== 'all') {
      filters.category = (schema) => schema.categoryId === categoryFilter
    }
    return filters
  }, [categoryFilter])

  const filteredBuiltinSchemas = useFilteredItems({
    items: builtinSchemas,
    searchTerm: schemaSearchQuery,
    getSearchTexts: getSchemaSearchTexts,
    filters: builtinFilters,
  })

  const visibleSchemas =
    activeSchemaTab === 'uploaded' ? uploadedSchemas : filteredBuiltinSchemas

  const navigate = useNavigate()
  const [pinnedSchemas, togglePinnedSchema] =
    useUserStoragePinned<PinnedSchemaProps>('schemas.pinned')
  const {add: addRecentSchema} =
    useUserStorageRecent<RecentItemProps>('schemas.recent')
  const [selectedEntrySchema, setSelectedEntrySchema] = useState<EntrySchema>()
  const [filename, setFilename] = useState('')
  const [filenameError, setFilenameError] = useState('')
  const [pendingNavigation, setPendingNavigation] = useState<string>()
  const {showError} = useSnackbar()
  const [activeStep, setActiveStep] = useState(0)

  const nSteps = 2
  const nextDisabled = activeStep >= nSteps - 1
  const backDisabled = activeStep <= 0

  const {mutateAsync: createEntry, isPending, reset} = useCreateEntry()

  const entrySchemasErrorMessage = useMemo(() => {
    return uploadedSchemasError instanceof Error
      ? uploadedSchemasError.message
      : uploadedSchemasError
        ? String(uploadedSchemasError)
        : 'Uploaded schemas could not be loaded.'
  }, [uploadedSchemasError])

  useEffect(() => {
    if (isUploadedError && uploadedSchemasError) {
      showError(entrySchemasErrorMessage)
    }
  }, [
    isUploadedError,
    uploadedSchemasError,
    entrySchemasErrorMessage,
    showError,
  ])

  const resetForm = useCallback(() => {
    setFilename('')
    setActiveStep(0)
    setActiveSchemaTab('builtin')
    setOwnerFilter('upload')
    setCategoryFilter('all')
    setSchemaSearchQuery('')
    setDebouncedSearchQuery('')
    setFilenameError('')
    setSelectedEntrySchema(undefined)
    reset()
  }, [reset])

  const handleClose = useCallback(() => {
    if (!isPending) {
      onClose()
    }
  }, [isPending, onClose])

  const handleExited = useCallback(() => {
    resetForm()
    if (pendingNavigation) {
      const destination = pendingNavigation
      setPendingNavigation(undefined)
      navigate({to: destination})
    }
  }, [navigate, pendingNavigation, resetForm])

  const handleBack = () => {
    setActiveStep((step) => step - 1)
  }

  const handleNext = () => {
    setActiveStep((step) => step + 1)
  }

  const handleSchemaTabChange = useCallback(
    (_event: React.SyntheticEvent, value: SchemaTab) => {
      setActiveSchemaTab(value)
      setSchemaSearchQuery('')
      setDebouncedSearchQuery('')
      setCategoryFilter('all')
    },
    [],
  )

  const handleSchemaChange = useCallback((schema: EntrySchema) => {
    setActiveSchemaTab(schema.source === 'uploaded' ? 'uploaded' : 'builtin')
    setSelectedEntrySchema(schema)
    handleNext()
  }, [])

  const handleSchemaSelect = useCallback(
    ({id}: {id: string}) => {
      const schema = allEntrySchemas?.find((s) => s.id === id)
      if (schema) {
        handleSchemaChange(schema)
      } else {
        showError(
          'The selected schema could not be found. It may have been deleted or renamed.',
        )
      }
    },
    [allEntrySchemas, handleSchemaChange, showError],
  )

  const handleFilenameChange = useCallback((filename: string) => {
    setFilename(filename)
    const {error} = validateFilePath(filename)
    setFilenameError(error)
  }, [])

  const handleCreate = useCallback(
    async (filenameOverride?: string) => {
      const targetFilename = filenameOverride ?? filename
      if (!selectedEntrySchema || !targetFilename) return

      try {
        const entryId = await createEntry({
          projectId,
          path,
          filename: targetFilename,
          m_def: selectedEntrySchema.m_def,
          m_def_id: selectedEntrySchema.m_def_id,
          template: selectedEntrySchema.template,
        })
        addRecentSchema(selectedEntrySchema.id, {
          id: selectedEntrySchema.id,
          title: selectedEntrySchema.name,
          path: '',
          lastVisited: new Date(),
        })
        setPendingNavigation(
          `/projects/${projectId}/entries/${entryId}/archive/data`,
        )
        handleClose()
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error)
        if (message.includes('already exists')) {
          setFilenameError('An entry with this filename already exists.')
        } else {
          setFilenameError(message)
        }
      }
    },
    [
      filename,
      selectedEntrySchema,
      createEntry,
      addRecentSchema,
      projectId,
      path,
      handleClose,
      navigate,
    ],
  )

  const handleFilenameKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        const currentValue = (event.target as HTMLInputElement).value
        const {value: validatedFilename, error} = validateFilePath(currentValue)
        if (!error && validatedFilename && selectedEntrySchema && !isPending) {
          handleFilenameChange(currentValue)
          handleCreate(validatedFilename)
        }
      }
    },
    [selectedEntrySchema, isPending, handleFilenameChange, handleCreate],
  )

  return (
    <Dialog
      open={open}
      fullWidth={true}
      maxWidth='md'
      onClose={handleClose}
      slotProps={{transition: {onExited: handleExited}}}
    >
      <ConfirmDialogTitle
        title='Create a new entry from schema'
        subtitle={
          activeStep === 0
            ? 'Select the schema for this entry. The schema defines the structure of the data.'
            : path
              ? `Enter a filename for your entry. The entry will be saved in "${path}".`
              : 'Enter a filename for your entry. The entry will be saved in the current project.'
        }
        step={activeStep + 1}
        nSteps={nSteps}
      />
      <Divider />
      {/* overflowX is hidden so that the sticky header of EntrySchemaList can
          bleed over the horizontal padding without adding a scrollbar. */}
      <DialogContent sx={{overflowX: 'hidden'}}>
        {activeStep === 0 && (
          <>
            <Grid container columnSpacing={2}>
              <Grid size={{xs: 12, md: 6}}>
                <PinnedSchemas onSelect={handleSchemaSelect} />
              </Grid>
              <Grid size={{xs: 12, md: 6}}>
                <RecentSchemas onSelect={handleSchemaSelect} />
              </Grid>
            </Grid>
            <PageActions title='All Schemas' sx={{mb: 0}} />
            <EntrySchemaList
              header={
                <Tabs
                  value={activeSchemaTab}
                  onChange={handleSchemaTabChange}
                  aria-label='schema source tabs'
                  sx={{borderBottom: 1, borderColor: 'divider', mb: 2}}
                >
                  <Tab label='Built-in schemas' value='builtin' />
                  <Tab label='Custom schemas' value='uploaded' />
                </Tabs>
              }
              notice={
                !isBuiltInTab &&
                uploadedSchemasTotal > 500 && (
                  <Alert severity='info' sx={{mb: 2}}>
                    Showing first 500 results. Provide a search term to narrow
                    down the results.
                  </Alert>
                )
              }
              pinnedSchemas={pinnedSchemas}
              togglePinnedSchema={togglePinnedSchema}
              schemas={visibleSchemas}
              onSelect={handleSchemaChange}
              selectedSchemaId={selectedEntrySchema?.id}
              isBuiltIn={isBuiltInTab}
              ownerFilter={ownerFilter}
              onOwnerFilterChange={setOwnerFilter}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
              categoryOptions={categoryOptions}
              searchQuery={schemaSearchQuery}
              onSearchQueryChange={setSchemaSearchQuery}
              isLoading={!isBuiltInTab && isUploadedLoading}
            />
          </>
        )}
        {activeStep === 1 && selectedEntrySchema && (
          <>
            <FormControl fullWidth sx={{mb: 2}}>
              <FormLabel>Selected schema</FormLabel>
              <Box
                sx={{
                  border: 1,
                  mt: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                  height: reorderableListItemHeight,
                }}
              >
                <Box sx={{flex: 1, overflow: 'hidden'}}>
                  <PinnedSchema
                    id={selectedEntrySchema.id}
                    title={selectedEntrySchema.name}
                  />
                </Box>
              </Box>
            </FormControl>
            <Value
              required
              value={filename}
              onChange={handleFilenameChange}
              editable
              fullWidth
              label='Filename'
              error={!!filenameError}
              helperText={filenameError}
            >
              <Text
                submitOnTypingDelay={0}
                inputProps={{
                  autoFocus: true,
                  onKeyDown: handleFilenameKeyDown,
                  endAdornment: (
                    <InputAdornment position='end'>
                      .archive.json
                    </InputAdornment>
                  ),
                }}
              />
            </Value>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isPending}>
          Cancel
        </Button>
        <Button disabled={backDisabled} onClick={handleBack}>
          Back
        </Button>
        {nextDisabled ? (
          <Button
            onClick={() => handleCreate()}
            variant='contained'
            disabled={
              !filename || !!filenameError || !selectedEntrySchema || isPending
            }
          >
            {isPending ? 'Creating...' : 'Create'}
          </Button>
        ) : (
          <Button
            disabled={nextDisabled || !selectedEntrySchema}
            onClick={handleNext}
          >
            Next
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
})

export default CreateEntryDialog
