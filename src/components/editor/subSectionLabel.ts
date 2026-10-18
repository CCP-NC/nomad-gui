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

/**
 * The label of a section from its values: the label quantity of its definition,
 * otherwise a conventional identifying quantity. `undefined` if none of them has
 * a value, callers choose their own fallback, e.g. the index of the item.
 */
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

  // The fetched m_def may be incomplete. A reference can still use the label
  // quantity from its declared section definition.
  const labelQuantityKeys = [
    getLabelQuantity(itemSectionDef),
    getLabelQuantity(sectionDef),
  ]
  for (const key of new Set(labelQuantityKeys)) {
    if (!key) continue
    const value = extractStringValue(
      (subSection as Record<string, unknown>)[key],
    )
    if (value) return value
  }

  // Otherwise use the first conventional identifying quantity defined by the
  // section schema. Definitions from the API mark quantities with m_type, their
  // m_def references the quantity's own definition.
  const candidateKey = ['label', 'name', 'type', 'id'].find((key) => {
    const property = itemSectionDef?.all_properties?.[key]
    return property?.m_type === 'quantity' || property?.m_def === quantityMDef
  })
  if (candidateKey) {
    const value = extractStringValue(
      (subSection as Record<string, unknown>)[candidateKey],
    )
    if (value) return value
  }

  return undefined
}
