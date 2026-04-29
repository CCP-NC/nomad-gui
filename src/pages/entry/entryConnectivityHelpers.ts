import {EntryMetadataResponse} from '../../models/graphResponseModels'

type EntryReference = {
  target_entry_id?: string
}

type SectionDef = {
  definition_qualified_name?: string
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
