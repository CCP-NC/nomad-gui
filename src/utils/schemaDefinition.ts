import {
  Quantity,
  Section,
  SubSection,
  plotlyFigureQuantityMDef,
  quantityMDef,
  subSectionMDef,
} from './metainfo'

export type SchemaDefinition = Section | Quantity | SubSection

export function isQuantityDef(def: SchemaDefinition): def is Quantity {
  if ('type' in def) return true
  const m = (def as {m_def?: string}).m_def
  return m === quantityMDef || m === plotlyFigureQuantityMDef
}

export function isSubSectionDef(def: SchemaDefinition): def is SubSection {
  if ('sub_section' in def) return true
  return (def as {m_def?: string}).m_def === subSectionMDef
}

export function isSectionDef(def: SchemaDefinition): def is Section {
  return !isQuantityDef(def) && !isSubSectionDef(def)
}
