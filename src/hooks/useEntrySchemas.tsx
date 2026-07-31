import {useQuery} from '@tanstack/react-query'
import {useMemo} from 'react'

import {getUploadedEntrySchemasOptions} from '../api/queries'
import useApi from '../api/useApi'
import {
  Section,
  getEntrySchemaSections,
  globalMetainfo,
} from '../utils/metainfo'
import {JSONObject} from '../utils/types'

export type EntrySchemaOwnerFilter = 'upload' | 'user' | 'visible'

export type EntrySchema = {
  id: string
  name: string
  description?: string
  isBuiltin: boolean
  source?: 'builtin' | 'uploaded'
  sourceLabel?: string
  section: Section
  m_def: string
  m_def_id?: string
  template?: JSONObject
}

function getSchemaAnnotation(section: Section) {
  return section.m_annotations?.schema?.[0] as JSONObject | undefined
}

function getSchemaLabel(section: Section) {
  const schemaAnnotation = getSchemaAnnotation(section)
  return section.label || (schemaAnnotation?.label as string) || section.name
}

function getSchemaDescription(section: Section) {
  const schemaAnnotation = getSchemaAnnotation(section)
  return (
    (schemaAnnotation?.description as string | undefined) ||
    (section.m_raw.description as string | undefined) ||
    ''
  )
}

function getSchemaTemplate(section: Section) {
  return section.m_annotations?.template?.[0] as JSONObject | undefined
}

function buildBuiltinEntrySchema(section: Section): EntrySchema {
  const mDef = section.m_def?.split('@')[0] || ''

  return {
    id: mDef,
    name: getSchemaLabel(section),
    description: getSchemaDescription(section),
    isBuiltin: true,
    section,
    m_def: mDef,
    template: getSchemaTemplate(section),
  }
}

/**
 * Hook for retrieving available built-in entry schemas.
 */
export function useBuiltinEntrySchemas() {
  const builtinSchemas = useMemo(() => {
    if (!globalMetainfo) {
      return []
    }

    return getEntrySchemaSections(globalMetainfo).map(buildBuiltinEntrySchema)
  }, [])

  return useMemo(() => {
    return {
      data: builtinSchemas,
      isLoading: false,
      isError: false,
      error: null,
    }
  }, [builtinSchemas])
}

/**
 * Hook for retrieving available uploaded entry schemas from all user accessible uploads.
 */
export function useUploadedEntrySchemas(
  filter: EntrySchemaOwnerFilter = 'user',
  search = '',
  options?: {enabled?: boolean; uploadId?: string},
) {
  const api = useApi()

  // The 'upload' filter uses the 'visible' owner together with an upload_id
  // restriction so that schemas in shared uploads are also included.
  const owner = filter === 'user' ? 'user' : 'visible'
  const uploadId = filter === 'upload' ? options?.uploadId : undefined

  const uploadedSchemasQuery = useQuery(
    getUploadedEntrySchemasOptions(
      api,
      owner,
      search,
      options?.enabled ?? true,
      uploadId,
    ),
  )
  const {data, isLoading, isError, error} = uploadedSchemasQuery

  return useMemo(() => {
    return {
      data: data?.schemas || [],
      total: data?.total || 0,
      isLoading,
      isError,
      error,
    }
  }, [data, isLoading, isError, error])
}
