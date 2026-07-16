import {queryOptions, useQuery} from '@tanstack/react-query'
import {MRT_ExpandedState} from 'material-react-table'
import {useCallback, useEffect, useMemo, useState} from 'react'

import {queryKeys} from '../../../api/queryKeys'
import useApi from '../../../api/useApi'
import {EntryResponse, GraphResponse} from '../../../models/graphResponseModels'
import {
  Section,
  SubSection,
  getSectionDefinition,
  sectionMDef,
} from '../../../utils/metainfo'
import {SectionSelectOptions} from '../../navigation/useSelect'
import {
  isInstanceOf,
  resolveDefinition,
  toQualifiedNameFromMetainfoRef,
} from './Reference.utils'

export type EntryOption = EntryResponse & {
  entry_id: string
  upload_id: string
  upload_name?: string
  mainfile?: string
  entry_name?: string
}

export type SectionOption = {
  path: string
  label: string
  route: string
}

/**
 * Encapsulates the state and data-loading flow for the reference selection
 * dialog so the component can stay mostly presentational.
 *
 * The hook coordinates:
 * - filter/search/sort state
 * - paginated entry loading
 * - resolving the selected entry archive
 * - extracting matching subsection targets from that archive
 */
export function useReferenceSelectDialog({
  initialPath,
  open,
  selectOptions,
}: {
  initialPath: string
  open: boolean
  selectOptions: SectionSelectOptions
}) {
  const api = useApi()
  const [selectedEntryId, setSelectedEntryId] = useState<string | undefined>()
  const [selectedPath, setSelectedPath] = useState<string | undefined>()
  const [expanded, setExpanded] = useState<MRT_ExpandedState>({})

  const currentUploadId = useMemo(() => {
    const match = initialPath.match(/\/uploads\/([^/]+)\/archive\//)
    return match?.[1]
  }, [initialPath])

  const baseSectionDefinition = useMemo(() => {
    if (!selectOptions.sectionDefinition) return undefined
    try {
      return getSectionDefinition(selectOptions.sectionDefinition)
    } catch {
      return undefined
    }
  }, [selectOptions.sectionDefinition])

  const baseQualifiedName = useMemo(() => {
    if (!baseSectionDefinition) return undefined
    return toQualifiedNameFromMetainfoRef(
      baseSectionDefinition.m_def,
      baseSectionDefinition.name,
    )
  }, [baseSectionDefinition])

  useEffect(() => {
    if (!open) return
    setSelectedEntryId(undefined)
    setSelectedPath(undefined)
    setExpanded({})
  }, [open])

  const selectedSectionsQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.referenceSelectSections(
        selectedEntryId ?? null,
        baseQualifiedName ?? null,
        selectOptions.sectionDefinition ?? null,
      ),
      enabled: open && !!selectedEntryId,
      staleTime: 30 * 1000,
      queryFn: async () => {
        if (!selectedEntryId) return []

        const graph = (
          api as unknown as {
            graph?: (request: unknown) => Promise<GraphResponse>
          }
        )?.graph
        if (typeof graph !== 'function') return []

        const response = await graph({
          entries: {[selectedEntryId]: {archive: '*', upload_id: '*', entry_id: '*'}},
        })
        const entry = response.entries?.[selectedEntryId] as EntryResponse
        const archive = entry?.archive as Record<string, unknown> | undefined

        if (!archive) return []

        return extractSections(
          archive,
          entry.upload_id || '',
          entry.entry_id || '',
          baseSectionDefinition,
        )
      },
    }),
  )

  const visibleSections = useMemo(() => {
    return selectedSectionsQuery.data ?? []
  }, [selectedSectionsQuery.data])

  const handleRowClick = useCallback((entry: EntryOption) => {
    setSelectedEntryId(entry.entry_id)
  }, [])

  return {
    expanded,
    setExpanded,
    selectedEntryId,
    selectedPath,
    setSelectedPath,
    visibleSections,
    selectedSectionsQuery,
    handleRowClick,
    currentUploadId,
  }
}

function isGenericLabel(label: string, path: string) {
  const lastPart = path.split('/').pop()
  return label === lastPart
}

/**
 * Traverses an archive and extracts paths that match a given base definition.
 */
export async function extractSections(
  archive: Record<string, unknown>,
  uploadId: string,
  entryId: string,
  baseSectionDefinition: Section | undefined,
): Promise<SectionOption[]> {
  const collected: SectionOption[] = []

  const visit = async (
    node: unknown,
    path: string,
    currentDefinitionOrId: string | Section | undefined,
  ): Promise<void> => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return
    const data = node as Record<string, unknown>

    // Resolve definition for this node
    const m_def = data.m_def as string | Section | undefined
    const subDef = resolveDefinition(currentDefinitionOrId)
    let explicitDef = resolveDefinition(m_def)

    // Shortcut: if the explicit m_def matches the inherited sub-section definition,
    // use the one from the parent as it might be better resolved (especially in tests).
    if (typeof m_def === 'string' && subDef && subDef.m_def === m_def) {
      explicitDef = subDef
    }

    // Prioritize the explicit definition if it's fully resolved,
    // otherwise fallback to the inferred sub-section definition.
    const definition = explicitDef?.all_properties ? explicitDef : subDef

    // Check match
    if (
      (!baseSectionDefinition ||
        isInstanceOf(definition, baseSectionDefinition)) &&
      (definition?.m_def !== sectionMDef || definition?.name)
    ) {
      const label =
        ((data.label as string) && !isGenericLabel(data.label as string, path)
          ? (data.label as string)
          : undefined) ||
        definition?.label ||
        definition?.name ||
        (data.name as string) ||
        path.split('/').pop() ||
        'section'
      collected.push({
        path,
        label: `${label} (./${path})`,
        route: `/projects/${uploadId}/entries/${entryId}/archive/${path}`,
      })
    }

    // Traverse children
    for (const [key, child] of Object.entries(data)) {
      if (key.startsWith('m_')) continue
      const subSectionProperty = (definition as Section)?.all_sub_sections?.[
        key
      ] as SubSection | undefined
      const subDef = subSectionProperty?.sub_section

      if (Array.isArray(child)) {
        for (const [index, item] of child.entries()) {
          await visit(item, `${path}${path ? '/' : ''}${key}/${index}`, subDef)
        }
      } else {
        await visit(child, `${path}${path ? '/' : ''}${key}`, subDef)
      }
    }
  }

  // Start archive traversal (usually from 'data' or root)
  if (archive.data) {
    await visit(
      archive.data,
      'data',
      (archive.data as Record<string, unknown>)?.m_def as
        | string
        | Section
        | undefined,
    )
  } else {
    for (const key of Object.keys(archive)) {
      if (
        !key.startsWith('m_') &&
        key !== 'metadata' &&
        typeof archive[key] === 'object'
      ) {
        await visit(
          archive[key],
          key,
          (archive[key] as Record<string, unknown>)?.m_def as
            | string
            | Section
            | undefined,
        )
      }
    }
  }

  return Array.from(
    new Map(collected.map((item) => [item.path, item])).values(),
  )
}
