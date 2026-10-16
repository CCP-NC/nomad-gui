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
  Tooltip,
} from '@mui/material'
import {useQuery, useQueryClient} from '@tanstack/react-query'
import {Link, useNavigate} from '@tanstack/react-router'
import {useRouter} from '@tanstack/react-router'
import {useEffect, useState} from 'react'

import {
  getArchiveOptions,
  getReferenceCreateUploadsOptions,
} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {
  createArchiveEntry,
  invalidateCreatedEntryState,
} from '../../../hooks/useCreateEntry'
import useLocalState from '../../../hooks/useLocalState'
import {
  refType,
  resolveNomadUrl,
  resolveNomadUrlNoThrow,
} from '../../../legacy/utils'
import {
  EntryResponse,
  MSectionResponse,
} from '../../../models/graphResponseModels'
import {Property, Quantity, Section} from '../../../utils/metainfo'
import {JSONValue} from '../../../utils/types'
import {assert} from '../../../utils/utils'
import QuantityValue from '../../archive/QuantityValue'
import {getArchive, tryGetDefinition} from '../../archive/useArchive'
import {getSubSectionLabel} from '../../editor/subSectionLabel'
import {AddCircleIcon, ClearIcon, EditIcon, OpenIcon} from '../../misc/icons'
import {SelectDialogButton} from '../../navigation/Select'
import {
  QuantitySelectOptions,
  SectionSelectOptions,
  SelectOptions,
} from '../../navigation/useSelect'
import CopyToClipboardAction from '../actions/CopyToClipboardAction'
import PropsProvider from '../utils/PropsProvider'
import useProps from '../utils/useProps'
import PrimitiveProps from './PrimitiveProps'
import {
  relativizeReferenceSelection,
  validateReferenceValue,
} from './Reference.utils'
import ReferencePreviewDrawer, {
  ReferenceEntity,
  ReferenceEntityIcon,
} from './ReferencePreviewDrawer'
import ReferenceSelectDialog from './ReferenceSelectDialog'
import Text, {DynamicTextProps, TextProps} from './Text'

export type ReferenceProps = PrimitiveProps<string | undefined> & TextProps

export type DynamicReferenceProps = DynamicTextProps

export type ReferenceDefinitionChoice = {
  label: string
  definitionUrl: string
  createDefinition?: string
  definitionId?: string
}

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
     * Optional href for the read-only link. Used by references whose value is
     * not a plain path, e.g. HDF5 references. Defaults to the value appended to
     * `initialPath`.
     */
    openHref?: string

    /**
     * Optional create-and-assign flow configuration. When provided, the reference field
     * can create a new referenced entry directly from the editor.
     */
    createTarget?: {
      definitionUrl: string
      createDefinition?: string
      definitionId?: string
      currentProjectId?: string
      archivePath?: string
      definitionChoices?: ReferenceDefinitionChoice[]
      getDefinitionChoices?: () => ReferenceDefinitionChoice[] | undefined
    }
    /** Resolve and show the target section's label when provided. */
    sectionLabelDefinition?: Section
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
    definitionId?: string
    overwrite?: boolean
  }) => Promise<void>
  currentProjectId?: string
  definitionChoices?: ReferenceDefinitionChoice[]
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
    ...getReferenceCreateUploadsOptions(api, currentProjectId),
    enabled: open,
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
  const selectedDefinitionId = definitionChoices?.find(
    (definition) => definition.definitionUrl === selectedDefinitionUrl,
  )?.definitionId

  const createReference = async (overwrite: boolean) => {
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
        definitionId: selectedDefinitionId,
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
  }

  const handleCreate = async () => {
    if (!selectedUpload?.uploadId || !name || !selectedCreateDefinition) {
      return
    }
    await createReference(false)
  }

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
    if (isLast && current) {
      current[part] = value
      return request
    }
    if (current && !current?.[part]) {
      current[part] = {m_def: '*'}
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
  openHref,
  createTarget,
  sectionLabelDefinition,
  ...props
}: GenericReferenceProps<S>) {
  const api = useApi()
  const queryClient = useQueryClient()
  label = label || selectOptions?.entity
  const {value, onChange, onError, actions, copyable, ...textProps} =
    useProps(props)
  const navigate = useNavigate()
  const router = useRouter()
  const {error} = textProps
  // Broken references are displayed as plain text instead of a link.
  const isLink = !(error && value !== undefined)
  const editable = textProps.editable
  const [textValue, setTextValue] = useLocalState(value)
  const [loading, setLoading] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [definitionChoices, setDefinitionChoices] = useState<
    ReferenceDefinitionChoice[] | undefined
  >(undefined)
  const [selectDialogOpen, setSelectDialogOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [referenceFocused, setReferenceFocused] = useState(false)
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
  const sectionEntryId = resolvedUrl?.isResolved
    ? resolvedUrl.entryId
    : undefined
  const sectionPath = resolvedUrl?.path?.replace(/^\/+/, '') || ''
  const targetDeployment = resolvedUrl?.deploymentUrl?.replace(/\/+$/, '')
  const {data: sectionLoad} = useQuery({
    ...getArchiveOptions(api, sectionEntryId || '', sectionPath, {
      noLoading: true,
    }),
    enabled: Boolean(
      sectionLabelDefinition &&
      selectOptions?.entity === 'section' &&
      sectionEntryId &&
      (!targetDeployment || initialPath.startsWith(`${targetDeployment}/`)),
    ),
  })
  const sectionValue =
    sectionLabelDefinition && sectionLoad && sectionEntryId
      ? getArchive(sectionEntryId).getValue(sectionPath)
      : undefined
  const sectionLabel =
    sectionValue &&
    typeof sectionValue === 'object' &&
    !Array.isArray(sectionValue)
      ? getSubSectionLabel(
          sectionValue as MSectionResponse,
          sectionLabelDefinition,
          false,
        )
      : undefined
  const canCreateReference = Boolean(
    editable &&
    !value &&
    createTarget?.definitionUrl &&
    selectOptions?.entity === 'section',
  )

  const validate = async (textValue: string | undefined) => {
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
  }

  const handleChange = (textValue: string | undefined) => {
    setTextValue(textValue || '')
    void validate(textValue)
  }

  const handleSelect = async (selectedPath: string) => {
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
  }

  const handleOpen: React.MouseEventHandler<HTMLElement> = (event) => {
    assert(parsedUrl !== undefined, 'Open should only be possible with value.')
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
          '*',
        )
        const path = (resolvedUrl.path || '').replace(/^\/+/, '')
        try {
          setLoading(true)

          // Use the parsed archive path rather than the raw reference value.
          // API route references include upload/entry routing segments that
          // are not part of the archive path.
          const response = await api.graph(request)
          const archive = (response.entries?.[entryId] as EntryResponse).archive
          const def = tryGetDefinition(archive as Archive, path)

          if (def) {
            const match = (
              selectOptions as QuantitySelectOptions
            )?.quantityDefinition?.match(/quantities\/\d+/)
            const defPath = match?.[0]
            // If selectOptions.quantityDefinition does not specify a `quantities/<index>` path segment,
            // fall back to def[1] (the target property definition returned by getDefinition for this archive path).
            const resolvedDef = defPath
              ? (resolvePath(def[0], defPath) as {name?: string} | undefined)
              : undefined
            const targetDef = resolvedDef || def[1]
            const expectedName = path.split('/').pop()
            if (targetDef?.name && targetDef.name !== expectedName) {
              throw new Error('The URL points to an incorrect definition.')
            } else {
              const resolvedValue = resolvePath(archive, path)
              setResolvedProperty({
                value: resolvedValue,
                definition: def?.[1],
              })
              setPreviewOpen(true)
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
      // Sections are previewed in a drawer instead of navigating away from
      // the entry that is currently being viewed or edited. The original
      // section stays reachable via the drawer's "Open full page" link.
      event.preventDefault()
      event.stopPropagation()
      setPreviewOpen(true)
    }
  }

  const handleCreateReference = async ({
    name,
    projectId,
    definitionUrl,
    definitionId,
    overwrite,
  }: {
    name: string
    projectId: string
    definitionUrl: string
    definitionId?: string
    overwrite?: boolean
  }) => {
    if (!definitionUrl) {
      return
    }

    const resolvedInitial = await resolveNomadUrl(initialPath)
    const archivePath = createTarget?.archivePath || 'data'
    if (!resolvedInitial.uploadId || !resolvedInitial.entryId) {
      throw new Error(`Could not resolve the current entry from ${initialPath}`)
    }

    const createEntry = async (overwriteIfExists = false) => {
      const result = await createArchiveEntry(api, {
        projectId,
        filename: name,
        m_def: definitionUrl,
        m_def_id: definitionId,
        overwriteIfExists,
      })
      invalidateCreatedEntryState(queryClient, projectId)
      const normalizedArchivePath = archivePath.replace(/^\/+/, '') || 'data'
      return `../uploads/${result.uploadId}/archive/${result.entryId}#${normalizedArchivePath}`
    }

    const relativeReference = await createEntry(Boolean(overwrite))
    setTextValue(relativeReference)
    onError?.(undefined)
    onChange?.(relativeReference)
  }

  const handleOpenCreateDialog = () => {
    const choices =
      createTarget?.definitionChoices ?? createTarget?.getDefinitionChoices?.()
    if (createTarget?.getDefinitionChoices && !choices?.length) {
      return
    }
    setDefinitionChoices(choices)
    setCreateDialogOpen(true)
  }

  // The resolved value of a quantity reference is previewed in the drawer.
  // Quantity definitions may carry specific schema URIs in m_def (e.g. `runschema.calculation.Dos.energies@...`)
  // so we check m_type === 'quantity' alongside the generic quantityMDef constant.
  const isResolvedQuantity =
    resolvedProperty?.definition?.m_def ===
      'nomad.metainfo.metainfo.Quantity' ||
    (resolvedProperty?.definition as {m_type?: string} | undefined)?.m_type ===
      'quantity'
  const quantityPreview =
    resolvedProperty && isResolvedQuantity ? (
      <QuantityValue
        definition={resolvedProperty.definition as Quantity}
        value={resolvedProperty.value as JSONValue}
        label={''}
        editable={false}
      />
    ) : undefined

  const entity = selectOptions?.entity as ReferenceEntity | undefined

  // Quantities do not have a page of their own, so the "Open full page" link
  // points to the section that contains the quantity instead. For that we drop
  // the trailing quantity segment from the resolved archive path.
  const fullPageUrl =
    entity === 'quantity' && resolvedUrl?.isResolved
      ? `/projects/${resolvedUrl.uploadId}/entries/${resolvedUrl.entryId}/archive${(
          resolvedUrl.path || ''
        ).replace(/\/[^/]*$/, '')}`
      : parsedUrl || undefined

  const referenceIcon = entity ? (
    <Tooltip title={`${entity} reference`}>
      <ReferenceEntityIcon
        entity={entity}
        fontSize='small'
        color={error ? 'error' : 'primary'}
        sx={{mr: 0.5}}
      />
    </Tooltip>
  ) : undefined

  return (
    <>
      {canCreateReference && createDialogOpen && (
        <CreateReferenceDialog
          open={createDialogOpen}
          onClose={() => setCreateDialogOpen(false)}
          onCreate={handleCreateReference}
          currentProjectId={createTarget?.currentProjectId}
          definitionChoices={
            definitionChoices ||
            createTarget?.definitionChoices ||
            (createTarget?.definitionUrl
              ? [
                  {
                    label: label || 'Section',
                    definitionUrl: createTarget.definitionUrl,
                    createDefinition:
                      createTarget.createDefinition ||
                      createTarget.definitionUrl,
                    definitionId: createTarget.definitionId,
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
        displayValue={sectionLabel || textProps.displayValue}
        copyable={copyable}
        inputProps={{
          ...textProps.inputProps,
          ...(editable && sectionLabel && !referenceFocused
            ? {value: sectionLabel}
            : {}),
          onFocus: (event) => {
            setReferenceFocused(true)
            textProps.inputProps?.onFocus?.(event)
          },
          onBlur: (event) => {
            setReferenceFocused(false)
            textProps.inputProps?.onBlur?.(event)
          },
          startAdornment: referenceIcon,
          endAdornment: (
            <>
              {actions}
              {editable && value && (
                <Tooltip title='Clear'>
                  <IconButton
                    size='small'
                    onClick={() => {
                      setTextValue('')
                      onError?.(undefined)
                      onChange?.(undefined)
                    }}
                  >
                    <ClearIcon />
                  </IconButton>
                </Tooltip>
              )}
              {canCreateReference && (
                <Tooltip title='Create and assign a new reference'>
                  <IconButton size='small' onClick={handleOpenCreateDialog}>
                    <AddCircleIcon />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title='Open'>
                {/* The span keeps the tooltip working while the button is
                disabled (MUI does not fire events on disabled elements). */}
                <span>
                  <IconButton
                    size='small'
                    onClick={handleOpen}
                    disabled={error || !value}
                    aria-label='Open'
                  >
                    <OpenIcon />
                  </IconButton>
                </span>
              </Tooltip>
              {/* This empty PropsProvider is necessary to not accidentaly
              prooagate props to values used in the select */}
              {/* TODO: Allow selecting a file from the current project for file references. */}
              {selectOptions?.entity !== 'file' && (
                <PropsProvider>
                  {selectOptions?.entity === 'section' ? (
                    <Tooltip title={`Select ${label}`}>
                      <IconButton
                        size='small'
                        onClick={() => setSelectDialogOpen(true)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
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
        displayStringProps={{
          startAdornment: referenceIcon,
          ...(!isLink
            ? undefined
            : selectOptions?.entity == 'file'
              ? onOpen
                ? {
                    component: 'a',
                    href:
                      openHref ??
                      `${initialPath}/${encodeURIComponent(textValue || '')}`,
                    onClick: (event: React.MouseEvent<HTMLElement>) => {
                      event.preventDefault()
                      onOpen(event, textValue)
                    },
                  }
                : {
                    component: Link,
                    to:
                      openHref ??
                      `${initialPath}/${encodeURIComponent(textValue || '')}`,
                  }
              : {
                  component: 'a',
                  href: router.buildLocation({to: parsedUrl}).href,
                  onClick: handleOpen,
                }),
        }}
        actions={
          loading ? (
            <CircularProgress size={20} />
          ) : isLink && copyable && textValue ? (
            // A click on a reference navigates, it copies with an action.
            <CopyToClipboardAction value={textValue} />
          ) : null
        }
        submitOnTypingDelay={-1}
      />
      {entity && entity !== 'file' && (
        <ReferencePreviewDrawer
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          entity={entity}
          title={label ? `Referenced ${label}` : undefined}
          fullPageUrl={fullPageUrl}
          entryId={entity === 'section' ? resolvedUrl?.entryId : undefined}
          path={entity === 'section' ? resolvedUrl?.path || '' : undefined}
        >
          {quantityPreview}
        </ReferencePreviewDrawer>
      )}
    </>
  )
}
