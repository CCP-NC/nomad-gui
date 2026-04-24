import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControl,
  FormLabel,
  Grid,
  IconButton,
  InputAdornment,
  Typography,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {memo, useCallback, useMemo, useState} from 'react'

import {useCreateEntry} from '../../hooks/useCreateEntry'
import {EntrySchema, useEntrySchemas} from '../../hooks/useEntrySchemas'
import ConfirmDialogTitle from '../dialogs/ConfirmDialogTitle'
import {ClearIcon} from '../misc/icons'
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
import EntrySchemaTable from './EntrySchemaTable'

const CreateEntryButton = memo(function CreateEntryDialog({
  projectId,
  disabled,
  path,
}: {
  projectId: string
  disabled: boolean
  path?: string
}) {
  const {data: allEntrySchemas, isLoading} = useEntrySchemas()
  const navigate = useNavigate()
  const [pinnedSchemas, togglePinnedSchema] =
    useUserStoragePinned<PinnedSchemaProps>('schemas.pinned')
  const {add: addRecentSchema} =
    useUserStorageRecent<RecentItemProps>('schemas.recent')
  const [selectedEntrySchema, setSelectedEntrySchema] = useState<EntrySchema>()
  const [open, setOpen] = useState(false)
  const [filename, setFilename] = useState('')
  const [filenameError, setFilenameError] = useState('')
  const {showError} = useSnackbar()
  const [activeStep, setActiveStep] = useState(0)
  const nSteps = 2
  const nextDisabled = activeStep >= nSteps - 1
  const backDisabled = activeStep <= 0

  const {mutateAsync: createEntry, isPending, reset} = useCreateEntry()

  const filteredSchemas = useMemo(() => {
    return allEntrySchemas?.filter((schema) => schema.isBuiltin) || []
  }, [allEntrySchemas])

  const resetForm = useCallback(() => {
    setFilename('')
    setActiveStep(0)
    setFilenameError('')
    setSelectedEntrySchema(undefined)
    reset()
  }, [reset])

  const handleClose = useCallback(() => {
    if (!isPending) {
      setOpen(false)
    }
  }, [isPending])

  const handleBack = () => {
    setActiveStep((step) => step - 1)
  }

  const handleNext = () => {
    setActiveStep((step) => step + 1)
  }

  const handleSchemaChange = useCallback((schema: EntrySchema) => {
    setSelectedEntrySchema(schema)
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

  const validateFilename = useCallback((filename: string) => {
    const validatedFilename = filename?.trim()

    if (validatedFilename === '' || !validatedFilename) {
      return {value: validatedFilename, error: 'Filename is required.'}
    }

    if (validatedFilename.includes('/')) {
      return {value: validatedFilename, error: 'Filename must not contain "/".'}
    }

    if (validatedFilename.includes('\0')) {
      return {
        value: validatedFilename,
        error: 'Filename must not contain null characters.',
      }
    }

    if (validatedFilename === '.' || validatedFilename === '..') {
      return {
        value: validatedFilename,
        error: 'Filename must not be "." or "..".',
      }
    }

    return {value: validatedFilename, error: ''}
  }, [])

  const handleFilenameChange = useCallback(
    (filename: string) => {
      setFilename(filename)
      const {error} = validateFilename(filename)
      setFilenameError(error)
    },
    [validateFilename],
  )

  const handleCreate = useCallback(
    async (filenameOverride?: string) => {
      const targetFilename = filenameOverride ?? filename
      if (!selectedEntrySchema || !targetFilename) return

      try {
        const entryId = await createEntry({
          projectId,
          path,
          filename: targetFilename,
          m_def: selectedEntrySchema.id,
        })
        addRecentSchema(selectedEntrySchema.id, {
          id: selectedEntrySchema.id,
          title: selectedEntrySchema.name,
          path: '',
          lastVisited: new Date(),
        })
        handleClose()
        navigate({to: `/projects/${projectId}/entries/${entryId}/archive/data`})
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
        const {value: validatedFilename, error} = validateFilename(currentValue)
        if (!error && validatedFilename && selectedEntrySchema && !isPending) {
          handleFilenameChange(currentValue)
          handleCreate(validatedFilename)
        }
      }
    },
    [
      validateFilename,
      selectedEntrySchema,
      isPending,
      handleFilenameChange,
      handleCreate,
    ],
  )

  if (isLoading) return null

  return (
    <>
      <Button
        variant='contained'
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        New entry
      </Button>
      <Dialog
        open={open}
        fullWidth={true}
        maxWidth='md'
        onClose={handleClose}
        slotProps={{transition: {onExited: resetForm}}}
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
        <DialogContent>
          <FormControl required fullWidth sx={{mb: 2}}>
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
              {selectedEntrySchema ? (
                <>
                  <Box sx={{flex: 1, overflow: 'hidden'}}>
                    <PinnedSchema
                      id={selectedEntrySchema.id}
                      title={selectedEntrySchema.name}
                    />
                  </Box>
                  {activeStep === 0 && (
                    <IconButton
                      size='small'
                      onClick={() => setSelectedEntrySchema(undefined)}
                      aria-label='Clear selection'
                    >
                      <ClearIcon fontSize='small' />
                    </IconButton>
                  )}
                </>
              ) : (
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{
                    px: 2,
                    textAlign: 'center',
                  }}
                >
                  No schema selected
                </Typography>
              )}
            </Box>
          </FormControl>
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
              <PageActions title='All Schemas' />
              {filteredSchemas && (
                <EntrySchemaTable
                  pinnedSchemas={pinnedSchemas}
                  togglePinnedSchema={togglePinnedSchema}
                  schemas={filteredSchemas}
                  onSelect={handleSchemaChange}
                  selectedSchemaId={selectedEntrySchema?.id}
                />
              )}
            </>
          )}
          {activeStep === 1 && (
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
                !filename ||
                !!filenameError ||
                !selectedEntrySchema ||
                isPending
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
    </>
  )
})

export default CreateEntryButton
