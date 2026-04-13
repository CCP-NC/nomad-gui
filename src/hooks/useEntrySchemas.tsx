import {useMemo} from 'react'

import {Section, globalMetainfo} from '../utils/metainfo'
import {JSONObject} from '../utils/types'

export type EntrySchema = {
  id: string
  name: string
  description?: string
  isBuiltin: boolean
  section: Section
}

/**
 * Hook for retrieving the available entry schemas from globalMetainfo.
 */
export function useEntrySchemas() {
  const schemas = useMemo(() => {
    if (!globalMetainfo) {
      return []
    }

    const allResolvedSections: Section[] = []

    // The globalMetainfo.data is a flat dictionary where keys are references like:
    // "metainfo/{package_name}/section_definitions/{index}"
    // and values are the section definitions directly.
    for (const ref in globalMetainfo.data) {
      // Resolve the section definition
      const resolvedSection = globalMetainfo.resolveSectionDef(ref)
      if (resolvedSection && resolvedSection.name) {
        allResolvedSections.push(resolvedSection)
      }
    }

    // Filter for sections that have 'EntryData' as one of their base sections
    // and are not explicitly disabled as schemas
    const entryDataSections = allResolvedSections.filter(
      (definition: Section) => {
        // Filter out definitions that are explicitly disabled as schemas
        if (definition.m_annotations?.schema?.[0]?.enabled === false) {
          return false
        }
        // Crucial check: must have 'EntryData' as one of its base sections
        return definition.all_base_sections?.find(
          (baseSection) => baseSection.name === 'EntryData',
        )
      },
    )

    // Map to EntrySchema type with proper metadata extraction
    const entrySchemas: EntrySchema[] = entryDataSections.map(
      (section: Section) => {
        const schemaAnnotation = section.m_annotations?.schema?.[0] as
          | JSONObject
          | undefined
        const label =
          section?.label || (schemaAnnotation?.label as string) || section.name

        return {
          id: section.m_def?.split('@')[0] || '',
          name: label,
          description: (section.m_raw.description as string) || '',
          isBuiltin: true, // All sections from globalMetainfo are built-in
          section: section,
        }
      },
    )

    return entrySchemas
  }, [])

  return useMemo(() => {
    return {
      data: schemas,
      isLoading: false,
      isError: false,
      error: null,
    }
  }, [schemas])
}
