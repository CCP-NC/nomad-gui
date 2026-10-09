import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Section as SectionDefinition,
  isUsableSectionDefinition,
  quantityMDef,
} from '../../utils/metainfo'

function extractStringValue(val: unknown): string | undefined {
  if (
    typeof val === 'string' ||
    typeof val === 'number' ||
    typeof val === 'boolean'
  ) {
    const s = String(val).trim()
    return s.length > 0 ? s : undefined
  }
  return undefined
}

function getLabelQuantity(
  definition: SectionDefinition | undefined,
): string | undefined {
  return definition?.more?.label_quantity
}

export function getSubSectionLabel(
  subSection: MSectionResponse | undefined,
  sectionDef?: SectionDefinition,
): string | undefined {
  if (!subSection || typeof subSection !== 'object') {
    return undefined
  }

  // Repeating sub-sections can be polymorphic: each item may use a subtype of the
  // declared item type, with its own label quantity. The m_def is already resolved
  // at this point, so prefer it over the type declared by the parent.
  const itemMDef = (subSection as {m_def?: unknown}).m_def
  const itemSectionDef = isUsableSectionDefinition(itemMDef)
    ? (itemMDef as SectionDefinition)
    : sectionDef

  // Match the old GUI: prefer an explicitly configured label quantity.
  const labelQuantityKey = getLabelQuantity(itemSectionDef)

  if (labelQuantityKey) {
    const val = extractStringValue(
      (subSection as Record<string, unknown>)[labelQuantityKey],
    )
    if (val) {
      return val
    }
  }

  // Otherwise use the first conventional identifying quantity defined by the
  // section schema.
  const candidateKey = ['label', 'name', 'type', 'id'].find(
    (key) => itemSectionDef?.all_properties?.[key]?.m_def === quantityMDef,
  )
  if (candidateKey) {
    const value = extractStringValue(
      (subSection as Record<string, unknown>)[candidateKey],
    )
    if (value) return value
  }

  return itemSectionDef?.name
}
