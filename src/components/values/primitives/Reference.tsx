import {CircularProgress, IconButton} from '@mui/material'
import {Link, useNavigate} from '@tanstack/react-router'
import {useCallback, useEffect, useState} from 'react'

import useApi from '../../../api/useApi'
import useLocalState from '../../../hooks/useLocalState'
import {refType, resolveNomadUrlNoThrow} from '../../../legacy/utils'
import {EntryResponse} from '../../../models/graphResponseModels'
import {Property, Quantity} from '../../../utils/metainfo'
import {JSONValue} from '../../../utils/types'
import {assert} from '../../../utils/utils'
import QuantityValue from '../../archive/QuantityValue'
import {tryGetDefinition} from '../../archive/useArchive'
import {EditIcon, OpenIcon} from '../../misc/icons'
import {SelectDialogButton} from '../../navigation/Select'
import {QuantitySelectOptions, SelectOptions} from '../../navigation/useSelect'
import PropsProvider from '../utils/PropsProvider'
import useProps from '../utils/useProps'
import PrimitiveProps from './PrimitiveProps'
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
  ...props
}: GenericReferenceProps<S>) {
  const api = useApi()
  label = label || selectOptions?.entity
  const {value, onChange, onError, actions, ...textProps} = useProps(props)
  const navigate = useNavigate()
  const {error} = textProps
  const [textValue, setTextValue] = useLocalState(value)
  const [loading, setLoading] = useState(false)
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

  const validate = useCallback(
    (textValue: string | undefined) => {
      if (!textValue) {
        onChange?.(undefined)
      } else {
        // TODO validate value
        onChange?.(textValue)
      }
    },
    [onChange],
  )

  const handleChange = useCallback(
    (textValue: string | undefined) => {
      setTextValue(textValue || '')
      validate(textValue)
    },
    [validate, setTextValue],
  )

  const handleSelect = useCallback(
    (selectedPath: string) => {
      // TODO: This path is not correct. It should be relative.
      setTextValue(selectedPath)
      onChange?.(selectedPath)
    },
    [setTextValue, onChange],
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
    <Text
      value={textValue}
      onChange={handleChange}
      {...textProps}
      inputProps={{
        ...textProps.inputProps,
        endAdornment: (
          <>
            {actions}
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
            <PropsProvider>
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
            </PropsProvider>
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
                  href: `${initialPath}/${encodeURIComponent(textValue)}`,
                  onClick: (event: React.MouseEvent<HTMLElement>) => {
                    event.preventDefault()
                    onOpen(event, textValue)
                  },
                }
              : {
                  component: Link,
                  to: `${initialPath}/${encodeURIComponent(textValue)}`,
                }
            : {
                component: 'a',
                href: parsedUrl,
                onClick: handleOpen,
              }
      }
      actions={loading ? <CircularProgress size={20} /> : null}
      submitOnTypingDelay={-1}
    />
  )
}
