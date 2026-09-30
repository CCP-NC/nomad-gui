import {EntryMetadataResponse} from '../../models/graphResponseModels'

type EntryReference = {
  target_entry_id?: string
}

type SectionDef = {
  definition_qualified_name?: string
}

export type ReferenceAuthor =
  | string
  | {
      name?: string
      first_name?: string
      last_name?: string
      user_id?: string
    }

export function formatReferenceAuthors(
  authors: ReferenceAuthor[] | undefined,
): string {
  const names = (authors || [])
    .map((author) => {
      if (typeof author === 'string') return author
      return (
        author.name ||
        [author.first_name, author.last_name].filter(Boolean).join(' ') ||
        author.user_id
      )
    })
    .filter((name): name is string => !!name)

  return names.length > 3
    ? `${names[0]}, ${names[names.length - 1]} et al`
    : names.join(', ')
}
export function getReferencingTargetEntryIds(
  index: EntryMetadataResponse,
): string[] {
  const references = (index.entry_references || []) as EntryReference[]
  return [
    ...new Set(references.map((ref) => ref.target_entry_id).filter(Boolean)),
  ] as string[]
}

export function getIsEntityEntry(index: EntryMetadataResponse): boolean {
  return ((index.section_defs || []) as SectionDef[]).some(
    (def) =>
      def?.definition_qualified_name ===
      'nomad.datamodel.metainfo.basesections.v1.Entity',
  )
}
