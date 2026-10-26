import {useQuery} from '@tanstack/react-query'
import {useMemo} from 'react'

import {getUploadedEntrySchemasOptions} from '../api/queries'
import useApi from '../api/useApi'
import {
  type Section,
  compareEntrySchemaCategoryIds,
  getEntrySchemaCategory,
  getEntrySchemaSections,
  getSchemaDescription,
  getSchemaLabel,
  getSchemaTemplate,
  globalMetainfo,
} from '../utils/metainfo'
import {JSONObject} from '../utils/types'

export type EntrySchemaOwnerFilter = 'upload' | 'user' | 'visible'

export type EntrySchemaCategoryFilter = 'all' | string

export type EntrySchema = {
  id: string
  name: string
  description?: string
  isBuiltin: boolean
  source?: 'builtin' | 'uploaded'
  sourceLabel?: string
  categoryId?: string
  categoryLabel?: string
  section: Section
  m_def: string
  m_def_id?: string
  template?: JSONObject
}

function buildBuiltinEntrySchema(section: Section): EntrySchema {
  const mDef = section.m_def?.split('@')[0] || ''
  const category = getEntrySchemaCategory(section)

  return {
    id: mDef,
    name: getSchemaLabel(section),
    description: getSchemaDescription(section),
    isBuiltin: true,
    categoryId: category.id,
    categoryLabel: category.label,
    section,
    m_def: mDef,
    template: getSchemaTemplate(section),
  }
}

function compareBuiltinEntrySchemas(left: EntrySchema, right: EntrySchema) {
  const categoryOrder = compareEntrySchemaCategoryIds(
    left.categoryId,
    right.categoryId,
  )
  if (categoryOrder !== 0) {
    return categoryOrder
  }
  return left.name.localeCompare(right.name)
}

/**
 * Hook for retrieving available built-in entry schemas.
 */
export function useBuiltinEntrySchemas() {
  const builtinSchemas = useMemo(() => {
    if (!globalMetainfo) {
      return []
    }

    return getEntrySchemaSections(globalMetainfo)
      .map(buildBuiltinEntrySchema)
      .sort(compareBuiltinEntrySchemas)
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
      options?.uploadId,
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
