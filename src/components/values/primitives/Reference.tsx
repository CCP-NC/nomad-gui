import {
  Alert,
  Autocomplete,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {Link, useNavigate} from '@tanstack/react-router'
import {useRouter} from '@tanstack/react-router'
import {useCallback, useEffect, useState} from 'react'

import useApi from '../../../api/useApi'
import useLocalState from '../../../hooks/useLocalState'
import {
  refType,
  resolveNomadUrl,
  resolveNomadUrlNoThrow,
} from '../../../legacy/utils'
import {
  EntryResponse,
  UploadResponse,
} from '../../../models/graphResponseModels'
import {Property, Quantity} from '../../../utils/metainfo'
import {JSONValue} from '../../../utils/types'
import {assert} from '../../../utils/utils'
import QuantityValue from '../../archive/QuantityValue'
import {tryGetDefinition} from '../../archive/useArchive'
import {AddCircleIcon, ClearIcon, EditIcon, OpenIcon} from '../../misc/icons'
import {SelectDialogButton} from '../../navigation/Select'
import {
  QuantitySelectOptions,
  SectionSelectOptions,
  SelectOptions,
} from '../../navigation/useSelect'
import PropsProvider from '../utils/PropsProvider'
import useProps from '../utils/useProps'
import PrimitiveProps from './PrimitiveProps'
import {
  relativizeReferenceSelection,
  validateReferenceValue,
} from './Reference.utils'
import ReferenceSelectDialog from './ReferenceSelectDialog'
import Text, {DynamicTextProps, TextProps} from './Text'

export type ReferenceProps = PrimitiveProps<string | undefined> & TextProps

export type DynamicReferenceProps = DynamicTextProps

export type GenericReferenceProps<S extends SelectOptions = SelectOptions> =
  ReferenceProps & {
    /**
     * The entity label that is used in select dialog title, description, buttos. etc.
     * The default is `entity`.
     */
    label?: string

    /**
     * The entity that can be edited with this reference.
     */
    selectOptions?: S

    /**
     * The initial path that is used in the select dialog or to compute the relative paths.
     */
    initialPath: string

    /**
     * Optional callback to override the default open behavior.
     */
    onOpen?: (event: React.MouseEvent<HTMLElement>, textValue?: string) => void

    /**
     * Optional create-and-assign flow configuration. When provided, the reference field
     * can create a new referenced entry directly from the editor.
     */
    createTarget?: {
      definitionUrl: string
      createDefinition?: string
      currentProjectId?: string
      archivePath?: string
      definitionChoices?: {
        label: string
        definitionUrl: string
        createDefinition?: string
      }[]
    }
  }

export type ParsedNomadUrl = {
  url: string
  type?: string
  relativeTo?: string
  deploymentUrl?: string
  uploadId?: string
  entryId?: string
  mainfile?: string
  path?: string
  qualifiedName?: string
  versionHash?: string
  isResolved?: boolean
  isExternal?: boolean
  error?: Error
}

type Archive = {
  [key: string]: Archive | unknown
}

type Request = {
  entries: Record<string, {archive: Archive}>
}

type UploadOption = {
  label: string
  uploadId: string
}

function CreateReferenceDialog({
  open,
  onClose,
  onCreate,
  currentProjectId,
  definitionChoices,
}: {
  open: boolean
  onClose: () => void
  onCreate: (args: {
    name: string
    projectId: string
    definitionUrl: string
    overwrite?: boolean
  }) => Promise<void>
  currentProjectId?: string
  definitionChoices?: {
    label: string
    definitionUrl: string
    createDefinition?: string
  }[]
}) {
  const api = useApi()
  const [name, setName] = useState('')
  const [selectedUpload, setSelectedUpload] = useState<UploadOption | null>(
    null,
  )
  const [selectedDefinitionUrl, setSelectedDefinitionUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | undefined>(undefined)
  const [showOverwriteDialog, setShowOverwriteDialog] = useState(false)

  const {data: uploads = [], isPending} = useQuery({
    // The current project id affects the rendered labels, so it must be part
    // of the cache key to avoid reusing stale "This upload" annotations.
    queryKey: ['reference-create-uploads', currentProjectId ?? null],
    queryFn: async () => {
      const response = await api.get<
        UploadResponse[] | {data?: UploadResponse[]}
      >('uploads?is_published=false&page_size=10000')
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : []
      return data.map((upload) => ({
        uploadId: upload.upload_id as string,
        label:
          upload.upload_id === currentProjectId
            ? `${upload.upload_name || upload.upload_id} (This upload)`
            : (upload.upload_name as string) || (upload.upload_id as string),
      }))
    },
    enabled: open,
    staleTime: 30 * 1000,
  })

  useEffect(() => {
    if (!open) {
      setName('')
      setSelectedUpload(null)
      setSelectedDefinitionUrl(definitionChoices?.[0]?.definitionUrl || '')
      setSubmitting(false)
      setSubmitError(undefined)
      setShowOverwriteDialog(false)
      return
    }
    if (definitionChoices?.length) {
      setSelectedDefinitionUrl((current) => {
        return current || definitionChoices[0].definitionUrl
      })
    }
    if (uploads.length === 0) {
      return
    }
    setSelectedUpload((current) => {
      if (current) {
        return current
      }
      return (
        uploads.find((upload) => upload.uploadId === currentProjectId) ||
        uploads[0]
      )
    })
  }, [currentProjectId, definitionChoices, open, uploads])

  const selectedDefinitionLabel =
    definitionChoices?.find(
      (definition) => definition.definitionUrl === selectedDefinitionUrl,
    )?.label || definitionChoices?.[0]?.label

  const selectedCreateDefinition =
    definitionChoices?.find(
      (definition) => definition.definitionUrl === selectedDefinitionUrl,
    )?.createDefinition || selectedDefinitionUrl

  const createReference = useCallback(
    async (overwrite: boolean) => {
      if (!selectedUpload?.uploadId || !name || !selectedCreateDefinition) {
        return
      }
      try {
        if (overwrite) {
          setShowOverwriteDialog(false)
        }
        setSubmitting(true)
        setSubmitError(undefined)
        await onCreate({
          name,
          projectId: selectedUpload.uploadId,
          definitionUrl: selectedCreateDefinition,
          overwrite,
        })
        onClose()
      } catch (error) {
        const message =
          (
            error as {
              apiMessage?: string
              response?: {data?: {detail?: string; description?: string}}
              message?: string
            }
          )?.apiMessage ||
          (
            error as {
              response?: {data?: {detail?: string; description?: string}}
            }
          )?.response?.data?.detail ||
          (
            error as {
              response?: {data?: {detail?: string; description?: string}}
            }
          )?.response?.data?.description ||
          (error as {message?: string})?.message ||
          'Failed to create the reference.'
        if (
          !overwrite &&
          message ===
            'The provided path already exists and overwrite_if_exists is set to False.'
        ) {
          setShowOverwriteDialog(true)
          return
        }
        setSubmitError(message)
      } finally {
        setSubmitting(false)
      }
    },
    [name, onClose, onCreate, selectedCreateDefinition, selectedUpload],
  )

  const handleCreate = useCallback(async () => {
    if (!selectedUpload?.uploadId || !name || !selectedCreateDefinition) {
      return
    }
    await createReference(false)
  }, [createReference, name, selectedCreateDefinition, selectedUpload])

  return (
    <>
      <Dialog
        open={open}
        onClose={submitting ? undefined : onClose}
        fullWidth
        maxWidth='sm'
      >
        <DialogTitle>
          {selectedDefinitionLabel
            ? `Create new reference of type ${selectedDefinitionLabel}`
            : 'Create new reference'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{pt: 1}}>
            <Autocomplete
              options={uploads}
              loading={isPending}
              value={selectedUpload}
              onChange={(_, value) => setSelectedUpload(value)}
              getOptionLabel={(option) => option.label}
              isOptionEqualToValue={(option, value) =>
                option.uploadId === value.uploadId
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label='Target upload'
                  slotProps={{
                    input: {
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {isPending ? <CircularProgress size={18} /> : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    },
                  }}
                />
              )}
            />
            <TextField
              autoFocus
              label='Name'
              value={name}
              onChange={(event) => setName(event.target.value)}
              helperText={name ? `${name}.archive.json` : 'Choose a file name'}
            />
            {(definitionChoices?.length || 0) > 1 && (
              <TextField
                select
                label='Inheriting classes'
                value={selectedDefinitionUrl}
                onChange={(event) =>
                  setSelectedDefinitionUrl(event.target.value)
                }
              >
                {definitionChoices?.map((option) => (
                  <MenuItem
                    key={option.definitionUrl}
                    value={option.definitionUrl}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
            {submitError && <Alert severity='error'>{submitError}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={() => void handleCreate()}
            disabled={
              !name ||
              !selectedUpload?.uploadId ||
              !selectedDefinitionUrl ||
              submitting
            }
          >
            {submitting ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={showOverwriteDialog}
        onClose={submitting ? undefined : () => setShowOverwriteDialog(false)}
      >
        <DialogTitle>Overwrite file</DialogTitle>
        <DialogContent>
          There is already a file with the same name in this path. Do you want
          to overwrite the file?
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setShowOverwriteDialog(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setShowOverwriteDialog(false)
              void createReference(true)
            }}
            disabled={submitting}
          >
            Overwrite
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

function createGraphApiRequest(
  entryId: string,
  path: string,
  value: unknown,
): Request {
  const request = {entries: {[entryId]: {archive: {m_def: '*'}}}} as Request
  const normalizedPath = path.replace(/\/(\d+)(?=\/)/g, '[$1]')
  const parts = normalizedPath.split('/').filter(Boolean)

  let current = request.entries[entryId].archive
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    const isLast = i === parts.length - 1
    const isParentSection = i === parts.length - 2
    if (isLast && current) {
      current[part] = value
      return request
    }
    if (current && !current?.[part]) {
      if (isParentSection) {
        current[part] = {m_def: '*'}
      } else {
        current[part] = {}
      }
    }
    current = current?.[part] as Archive
  }

  return request
}

function resolvePath(obj: unknown, path: string): unknown {
  if (!path || path === '/') return obj as Archive
  const parts = path.split('/').filter(Boolean)
  let current = obj as Archive

  for (const part of parts) {
    if (current == null) {
      return undefined
    }
    const key = /^\d+$/.test(part) ? Number(part) : part
    current = current[key] as Archive
  }

  return current
}

/**
 * A generic reference primitive component that can be composed in more specific
 * reference primitives for files, sections, etc.
 */
export default function Reference<S extends SelectOptions = SelectOptions>({
  label,
  selectOptions,
  initialPath,
  onOpen,
  createTarget,
  ...props
}: GenericReferenceProps<S>) {
  const api = useApi()
  label = label || selectOptions?.entity
  const {value, onChange, onError, actions, ...textProps} = useProps(props)
  const navigate = useNavigate()
  const router = useRouter()
  const {error} = textProps
  const editable = textProps.editable
  const [textValue, setTextValue] = useLocalState(value)
  const [loading, setLoading] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [selectDialogOpen, setSelectDialogOpen] = useState(false)
  const [resolvedProperty, setResolvedProperty] = useState<
    | {
        value: unknown
        definition: Property | undefined
      }
    | undefined
  >(undefined)

  const [resolvedInfo, setResolvedInfo] = useState<{
    resolvedUrl: ParsedNomadUrl | null
    parsedUrl: string
  }>({resolvedUrl: null, parsedUrl: ''})

  useEffect(() => {
    const resolve = async () => {
      const resolvedUrl = (await resolveNomadUrlNoThrow(
        value,
        initialPath,
      )) as ParsedNomadUrl
      if (!resolvedUrl) {
        setResolvedInfo({resolvedUrl: null, parsedUrl: ''})
        return
      }
      if (
        resolvedUrl.type !== refType.archive &&
        resolvedUrl.type !== refType.metainfo
      ) {
        onError?.(
          `Expected archive or metainfo reference, got ${resolvedUrl.type} type for ${value}`,
        )
      }
      if (resolvedUrl?.isResolved) {
        const entryId = resolvedUrl.entryId
        const projectId = resolvedUrl.uploadId
        const parsedUrl = resolvedUrl?.path
          ? `/projects/${projectId}/entries/${entryId}/archive${resolvedUrl.path}`
          : `/projects/${projectId}/entries/${entryId}/archive`
        setResolvedInfo({resolvedUrl, parsedUrl})
      } else {
        onError?.(`Could not resolve the url ${value}`)
        setResolvedInfo({resolvedUrl, parsedUrl: ''})
      }
    }
    if (selectOptions?.entity != 'file') {
      resolve()
    }
  }, [initialPath, onError, value, selectOptions])

  const {resolvedUrl, parsedUrl} = resolvedInfo
  const canCreateReference = Boolean(
    editable &&
    !value &&
    createTarget?.definitionUrl &&
    selectOptions?.entity === 'section',
  )

  const validate = useCallback(
    async (textValue: string | undefined) => {
      if (!textValue) {
        onError?.(undefined)
        onChange?.(undefined)
      } else if (selectOptions?.entity === 'file') {
        onError?.(undefined)
        onChange?.(textValue)
      } else {
        const validationError = await validateReferenceValue(
          textValue,
          initialPath,
          selectOptions,
          api,
        )
        onError?.(validationError)
        if (validationError) {
          return
        }
        onChange?.(textValue)
      }
    },
    [api, initialPath, onChange, onError, selectOptions],
  )

  const handleChange = useCallback(
    (textValue: string | undefined) => {
      setTextValue(textValue || '')
      void validate(textValue)
    },
    [validate, setTextValue],
  )

  const handleSelect = useCallback(
    async (selectedPath: string) => {
      if (selectOptions?.entity === 'file') {
        // Revert to develop logic for files
        setTextValue(selectedPath)
        onChange?.(selectedPath)
        return
      }

      // TODO: This path is not correct. It should be relative.
      try {
        const relativePath = await relativizeReferenceSelection(
          selectedPath,
          initialPath,
        )
        setTextValue(relativePath)
        onError?.(undefined)
        onChange?.(relativePath)
      } catch (error) {
        onError?.(
          `Could not use the selected ${label || 'reference'}. ${(error as Error).message}`,
        )
      }
    },
    [initialPath, label, onChange, onError, selectOptions, setTextValue],
  )

  const handleOpen: React.MouseEventHandler<HTMLElement> = useCallback(
    (event) => {
      assert(
        parsedUrl !== undefined,
        'Open should only be possible with value.',
      )
      if (onOpen) {
        event.preventDefault()
        event.stopPropagation()
        onOpen(event, textValue)
        return
      }
      if (selectOptions?.entity == 'quantity') {
        event.stopPropagation()
        event.preventDefault()
        const resolveValue = async () => {
          if (!value || !resolvedUrl) {
            return
          }
          if (!api) return
          const entryId = resolvedUrl.entryId as string
          const request = createGraphApiRequest(
            entryId,
            resolvedUrl.path || '',
            {
              m_request: {directive: 'resolved'},
              m_def: '*',
            },
          )
          try {
            setLoading(true)
            const path = value.replace(/^#?\//, '')
            const response = await api.graph(request)
            const archive = (response.entries?.[entryId] as EntryResponse)
              .archive
            const def = tryGetDefinition(archive as Archive, path)
            if (def) {
              const match = (
                selectOptions as QuantitySelectOptions
              )?.quantityDefinition?.match(/quantities\/\d+/)
              const defPath = match?.[0] || ''
              const resolvedDef = resolvePath(def?.[0], defPath)
              if (
                (resolvedDef as {name?: string})?.name != path.split('/').pop()
              ) {
                throw new Error('The URL points to an incorrect definition.')
              } else {
                const resolvedValue = resolvePath(archive, path)
                setResolvedProperty({
                  value: resolvedValue,
                  definition: def?.[1],
                })
              }
            } else {
              throw new Error('Could not resolve the definition.')
            }
          } catch (error) {
            setResolvedProperty(undefined)
            onError?.(
              `Could not resolve the url ${value}. ${(error as Error).message}`,
            )
          } finally {
            setLoading(false)
          }
        }

        resolveValue()
      } else if (selectOptions?.entity == 'file') {
        navigate({to: `${initialPath}/${encodeURIComponent(textValue)}`})
      } else {
        navigate({to: parsedUrl})
      }
    },
    [
      resolvedUrl,
      parsedUrl,
      onError,
      value,
      api,
      selectOptions,
      navigate,
      initialPath,
      textValue,
      onOpen,
    ],
  )

  const handleCreateReference = useCallback(
    async ({
      name,
      projectId,
      definitionUrl,
      overwrite,
    }: {
      name: string
      projectId: string
      definitionUrl: string
      overwrite?: boolean
    }) => {
      if (!definitionUrl) {
        return
      }

      const resolvedInitial = await resolveNomadUrl(initialPath)
      const archivePath = createTarget?.archivePath || 'data'
      if (!resolvedInitial.uploadId || !resolvedInitial.entryId) {
        throw new Error(
          `Could not resolve the current entry from ${initialPath}`,
        )
      }

      const createEntry = async (overwriteIfExists = false) => {
        const response = (await api.put(
          `uploads/${projectId}/raw/?file_name=${name}.archive.json&wait_for_processing=true&overwrite_if_exists=${
            overwriteIfExists ? 'true' : 'false'
          }`,
          {
            data: {
              m_def: definitionUrl,
            },
          },
        )) as {
          processing?: {
            upload_id?: string
            entry?: {
              entry_id?: string
              process_status?: string
              errors?: string[]
            }
          }
        }

        const processing = response.processing
        const entryId = processing?.entry?.entry_id
        const uploadId = processing?.upload_id || projectId
        const processStatus = processing?.entry?.process_status
        if (!entryId) {
          throw new Error(
            'The reference was created, but the new entry id was missing.',
          )
        }
        if (processStatus && processStatus !== 'SUCCESS') {
          throw new Error(
            processing?.entry?.errors?.join(', ') ||
              'Failed to create the referenced entry.',
          )
        }

        const normalizedArchivePath = archivePath.replace(/^\/+/, '') || 'data'
        return `../uploads/${uploadId}/archive/${entryId}#${normalizedArchivePath}`
      }

      const relativeReference = await createEntry(Boolean(overwrite))
      setTextValue(relativeReference)
      onError?.(undefined)
      onChange?.(relativeReference)
    },
    [api, createTarget, initialPath, onChange, onError, setTextValue],
  )

  if (resolvedProperty && resolvedProperty.definition) {
    if (
      resolvedProperty.definition?.m_def == 'nomad.metainfo.metainfo.Quantity'
    ) {
      return (
        <QuantityValue
          definition={resolvedProperty.definition as Quantity}
          value={resolvedProperty.value as JSONValue}
          label={''}
          editable={false}
        />
      )
    }
  }

  return (
    <>
      {canCreateReference && createDialogOpen && (
        <CreateReferenceDialog
          open={createDialogOpen}
          onClose={() => setCreateDialogOpen(false)}
          onCreate={handleCreateReference}
          currentProjectId={createTarget?.currentProjectId}
          definitionChoices={
            createTarget?.definitionChoices ||
            (createTarget?.definitionUrl
              ? [
                  {
                    label: label || 'Section',
                    definitionUrl: createTarget.definitionUrl,
                    createDefinition:
                      createTarget.createDefinition ||
                      createTarget.definitionUrl,
                  },
                ]
              : undefined)
          }
        />
      )}
      {selectOptions?.entity === 'section' && selectDialogOpen && (
        <ReferenceSelectDialog
          open={selectDialogOpen}
          onCancel={() => setSelectDialogOpen(false)}
          onSelect={(selectedPath) => {
            setSelectDialogOpen(false)
            void handleSelect(selectedPath)
          }}
          selectOptions={selectOptions as SectionSelectOptions}
          initialPath={initialPath}
          title={`Select ${label}`}
        />
      )}
      <Text
        value={textValue}
        onChange={handleChange}
        {...textProps}
        inputProps={{
          ...textProps.inputProps,
          endAdornment: (
            <>
              {actions}
              {editable && value && (
                <IconButton
                  size='small'
                  onClick={() => {
                    setTextValue('')
                    onError?.(undefined)
                    onChange?.(undefined)
                  }}
                  title='Clear'
                >
                  <ClearIcon />
                </IconButton>
              )}
              {canCreateReference && (
                <IconButton
                  size='small'
                  onClick={() => setCreateDialogOpen(true)}
                  title='Create and assign a new reference'
                >
                  <AddCircleIcon />
                </IconButton>
              )}
              <IconButton
                size='small'
                onClick={handleOpen}
                disabled={error || !value}
                title='Open'
              >
                <OpenIcon />
              </IconButton>
              {/* This empty PropsProvider is necessary to not accidentaly
              prooagate props to values used in the select */}
              {/* TODO: Allow selecting a file from the current project for file references. */}
              {selectOptions?.entity !== 'file' && (
                <PropsProvider>
                  {selectOptions?.entity === 'section' ? (
                    <IconButton
                      size='small'
                      title={`Select ${label}`}
                      onClick={() => setSelectDialogOpen(true)}
                    >
                      <EditIcon />
                    </IconButton>
                  ) : (
                    <SelectDialogButton
                      selectOptions={selectOptions}
                      initialPath={initialPath}
                      component={IconButton}
                      title={`Select ${label}`}
                      description={`Select the ${label} that you want to reference.`}
                      selectButtonLabel={`Select ${label}`}
                      onSelect={handleSelect}
                      size='small'
                    >
                      <EditIcon />
                    </SelectDialogButton>
                  )}
                </PropsProvider>
              )}
            </>
          ),
        }}
        displayStringProps={
          error && value !== undefined
            ? undefined
            : selectOptions?.entity == 'file'
              ? onOpen
                ? {
                    component: 'a',
                    href: `${initialPath}/${encodeURIComponent(textValue || '')}`,
                    onClick: (event: React.MouseEvent<HTMLElement>) => {
                      event.preventDefault()
                      onOpen(event, textValue)
                    },
                  }
                : {
                    component: Link,
                    to: `${initialPath}/${encodeURIComponent(textValue || '')}`,
                  }
              : {
                  component: 'a',
                  href: router.buildLocation({to: parsedUrl}).href,
                  onClick: handleOpen,
                }
        }
        actions={loading ? <CircularProgress size={20} /> : null}
        submitOnTypingDelay={-1}
      />
    </>
  )
}
