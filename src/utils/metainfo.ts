import {isObject} from 'lodash-es'

import {GraphResponse, MSectionResponse} from '../models/graphResponseModels'
import {JSONObject, JSONValue} from './types'
import {assert} from './utils'

export const metainfoDataTypePackage = 'nomad.metainfo.data_type'
export const quantityMDef = 'nomad.metainfo.metainfo.Quantity'
export const plotlyFigureQuantityMDef =
  'nomad.datamodel.metainfo.plot.PlotlyFigureQuantity'
export const sectionMDef = 'nomad.metainfo.metainfo.Section'
export const subSectionMDef = 'nomad.metainfo.metainfo.SubSection'

export type Package = {
  // List of all sections defined in this package
  section_definitions: {
    [namd: string]: Section
  }
}

export type Section = {
  m_raw: MSectionResponse
  m_resolved: boolean
  m_ref: string
  m_annotations?: SectionAnnotations
  name: string
  // The base sections
  base_sections: Section[]
  // The quantities that are defined directly in this section
  quantities: Quantity[]
  // The sub sections that are defined directly in this section
  sub_sections: SubSection[]
  // The sub sections that are defined in this section or any of its base sections
  all_base_sections: Section[]
  // The quantities that are defined in this section or any of its base sections
  all_quantities: {
    [name: string]: Quantity
  }
  // The sub sections that are defined in this section or any of its base sections
  all_sub_sections: {
    [name: string]: SubSection
  }
  // The sub sections and quantities that are defined in this section or any of its base sections
  all_properties: {
    [name: string]: Property
  }
}

export type MDef = {
  more?: {label: string}
  label?: string
  name: string
  m_def: string
  m_annotations?: QuantityAnnotations
}

type RegexFlags = 'i' | 'g' | 'm' | 's' | 'u' | 'y'

export type Pattern = {
  regex: string
  flags?: RegexFlags
  message?: string
}

export type QuantityAnnotations = {
  display?: Record<string, unknown>[]
  eln?: (Record<string, unknown> & {
    label?: string
    minValue?: number
    maxValue?: number
    pattern?: Pattern
  })[]
}

export type SectionAnnotations = {
  display?: {
    order: string[]
  }[]
  eln?: {
    hide: string[]
    properties: {
      order: string[]
      visible: string[]
      editable: string[]
    }
  }[]
}

export type Quantity = MDef & {
  m_def: typeof quantityMDef | typeof plotlyFigureQuantityMDef
  m_parent_index?: number
  type: Type
  shape: (string | number | '*')[]
  unit?: string
}

export type SubSection = {
  m_def: typeof subSectionMDef
  m_parent_index?: number
  name: string
  repeats: boolean
  sub_section: Section | string
  m_annotations?: QuantityAnnotations
}

export type Property = Quantity | SubSection

export type PythonType = {
  type_kind: 'python'
  type_data: 'str' | 'int' | 'float' | 'bool'
}
export type NumpyType = {
  type_kind: 'numpy'
  type_data: string
}
export type CustomType<TypeData = unknown> = {
  type_kind: 'custom'
  type_data: TypeData
}
export type ReferenceType = {
  type_kind: 'reference'
  type_data: Section
}
export type QuantityReferenceType = {
  type_kind: 'quantity_reference'
  type_data: string
}
export type EnumType = {
  type_kind: 'enum'
  type_data: string[]
}
export type UserType = {
  type_kind: 'User' | 'Author'
  type_data?: string
}
export type Type =
  | PythonType
  | NumpyType
  | CustomType
  | ReferenceType
  | QuantityReferenceType
  | EnumType
  | UserType

/**
 * Resolves a reference to a section within the given data structure.
 */
export function resolveRef(
  ref: string | JSONObject,
  metainfo: GraphResponse,
): JSONObject {
  if (typeof ref === 'object') return ref
  const refSegments = ref.split('/').filter((segment) => segment !== '')
  return refSegments.reduce((current: JSONObject, key) => {
    return current?.[key] as JSONObject
  }, metainfo as JSONObject)
}

/**
 * Resolves a section definition.
 */
export function resolveDef(
  identifier: string | JSONObject,
  metainfo: GraphResponse,
): JSONObject {
  if (typeof identifier === 'object') return identifier
  return (metainfo as JSONObject)[identifier] as JSONObject
}

function isNullish<T>(value: T): boolean {
  return value !== undefined && value !== null
}

/**
 * Given a section fills in all_base_sections, all_quantities, all_sub_sections and
 * all_properties by taking into account the base sections.
 */
export function fillSection(section: Section) {
  // Collect all base sections recursively
  const allBaseSections: Section[] = []
  const visitedSections = new Set<string>()

  const collectBaseSections = (currentSection: Section) => {
    if (visitedSections.has(currentSection.m_ref)) {
      return
    }
    visitedSections.add(currentSection.m_ref)

    for (const baseSection of currentSection.base_sections || []) {
      collectBaseSections(baseSection)
      if (!allBaseSections.includes(baseSection)) {
        allBaseSections.push(baseSection)
      }
    }
  }

  collectBaseSections(section)

  // Collect all quantities with child precedence
  const allQuantities: {[name: string]: Quantity} = {}

  // Start with base sections (in reverse order so child takes precedence)
  for (let i = allBaseSections.length - 1; i >= 0; i--) {
    const baseSection = allBaseSections[i]
    for (const quantity of baseSection.quantities || []) {
      allQuantities[quantity.name] = quantity
    }
  }

  // Override with current section's quantities
  for (const quantity of section.quantities || []) {
    allQuantities[quantity.name] = quantity
  }

  // Collect all sub sections with child precedence
  const allSubSections: {[name: string]: SubSection} = {}

  // Start with base sections (in reverse order so child takes precedence)
  for (let i = allBaseSections.length - 1; i >= 0; i--) {
    const baseSection = allBaseSections[i]
    for (const subSection of baseSection.sub_sections || []) {
      allSubSections[subSection.name] = subSection
    }
  }

  // Override with current section's sub sections
  for (const subSection of section.sub_sections || []) {
    allSubSections[subSection.name] = subSection
  }

  // Combine quantities and sub sections into all properties
  const allProperties: {[name: string]: Property} = {
    ...allQuantities,
    ...allSubSections,
  }

  // Update the section with all collected data
  section.all_base_sections = allBaseSections
  section.all_quantities = allQuantities
  section.all_sub_sections = allSubSections
  section.all_properties = allProperties
}

/**
 * Provides functionality to interpret metainfo and archive data that is retrieved from
 * the API or given as a static file.
 *
 * A Metainfo instance can be used to resolve definitions identified by their m_def into
 * complete definition objects by using the resolveSectionDef method. When this method is
 * used it will find the "raw" definition stored in the "data" attribute and then
 * construct a full Section object with all base sections, quantities and sub sections.
 * This object is then cached for later usage in the "resolvedSections" attribute. This
 * approach makes sure that we don't spend too startup time in resolving all definitions
 * beforehand, but only do it when the data is needed and cache it for the session
 * duration.
 *
 */
export class Metainfo {
  data: GraphResponse
  resolvedSections: {
    [ref: string]: Section
  }

  constructor(data: JSONObject) {
    this.data = data
    this.resolvedSections = {}
  }

  resolveDef(identifier: string): JSONObject {
    return resolveDef(identifier, this.data)
  }

  /**
   * A helper function to resolve a section identifier and get the section from an API
   * response.
   *
   * @param identifier A definition identifier, e.g. 'nomad.metainfo.Section@12345'
   * @param data A GraphResponse from the API
   * @returns The resolved section
   */
  resolveSectionDef(identifier: string): Section {
    // The reference might already be resolved
    if (typeof identifier === 'object') return identifier as Section

    assert(
      identifier && typeof identifier === 'string',
      'Invalid section reference.',
    )

    if (this.resolvedSections[identifier]) {
      return this.resolvedSections[identifier]
    }

    const sectionResponse = this.resolveDef(identifier)

    // This happens frequently. Not all metainfo is retrieved recursively and the API
    // response might miss some sections. We return an empty placeholder. The client must
    // be able to handle this.
    if (!sectionResponse) {
      return {
        m_def: sectionMDef,
      } as unknown as Section
    }

    const toSection = (section: string): Section =>
      this.resolveSectionDef(section)

    const toQuantity = (quantity: JSONObject): Quantity => {
      assert(quantity && typeof quantity === 'object', 'Invalid quantity.')
      const result = {...quantity} as Quantity
      if (result.type.type_kind === 'reference') {
        result.type.type_data = this.resolveSectionDef(
          result.type.type_data as unknown as string,
        )
      }

      return result
    }

    const toSubSection = (subSection: JSONObject): SubSection => {
      return {
        ...subSection,
        sub_section: this.resolveSectionDef(subSection.sub_section as string),
      } as SubSection
    }

    const section = {} as Section
    this.resolvedSections[identifier] = section

    Object.assign(section, {
      m_raw: sectionResponse,
      m_resolved: false,
      m_ref: identifier,
      m_annotations: sectionResponse.m_annotations || {},
      name: sectionResponse.name,
      base_sections:
        (sectionResponse.base_sections as string[])
          ?.filter(isNullish)
          .map(toSection) || [],
      quantities:
        (sectionResponse.quantities as JSONObject[])
          ?.filter(isNullish)
          .map(toQuantity) || [],
      sub_sections:
        (sectionResponse.sub_sections as JSONObject[])
          ?.filter(isNullish)
          .map(toSubSection) || [],
    } as Section)

    fillSection(section)

    return section
  }
}

/**
 * Recursively traverses through the given data object and removes all internal references
 * that where added by the API. If there is not m_def available the internal reference are
 * replaced with an empty object. If there are m_defs and we can figure out the type of
 * the internal reference, they are replaces with empty sections or arrays.
 */
export function removeInternalRefs(data: JSONObject) {
  const isInternalRef = (value: JSONValue) =>
    typeof value === 'string' && value.startsWith('__INTERNAL__:')

  const m_def = data?.m_def as Section | undefined

  for (const key in data) {
    if (key.startsWith('m_')) {
      continue
    }
    const value = data[key]
    const subSection = m_def?.all_sub_sections?.[key]
    if (isInternalRef(value)) {
      if (subSection) {
        if (subSection.repeats) {
          data[key] = []
        } else {
          data[key] = {
            m_def: subSection.sub_section,
          } as JSONObject
        }
      } else {
        data[key] = {}
      }
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (isInternalRef(item)) {
          if (subSection) {
            value[index] = {
              m_def: subSection.sub_section,
            } as JSONObject
          } else {
            value[index] = null
          }
        } else if (typeof item === 'object') {
          removeInternalRefs(item as JSONObject)
        }
      })
      if (value.every((item) => item === null)) {
        data[key] = []
      }
    } else if (typeof value === 'object') {
      removeInternalRefs(value as JSONObject)
    }
  }
}

/**
 * Recursively traverses through the given data object and
 * resolves all m_def references it can find.
 */
export function resolveAllMDefs(data: JSONObject, metainfo?: Metainfo) {
  if (!metainfo) {
    metainfo = globalMetainfo
    // Using the response metainfo is disabled for now: we use the global metainfo that is fetched once.
    // metainfo = new Metainfo(data)
  }
  const m_def = (data?.m_def as JSONObject)?.m_def
  if (typeof m_def === 'string') {
    data.m_def = metainfo.resolveSectionDef(m_def) as JSONObject
  }

  for (const key in data) {
    if (key.startsWith('m_')) {
      continue
    }
    const value = data[key]
    if (Array.isArray(value)) {
      for (const item of value) {
        if (isObject(item)) {
          resolveAllMDefs(item as JSONObject, metainfo)
        }
      }
    } else if (typeof value === 'object') {
      resolveAllMDefs(value as JSONObject, metainfo)
    }
  }
}

// This is the global metainfo that is fetched once when the application starts. TODO:
// this is at the moment the best way to deal having the metainfo available in the system
// for the ELN editing capabilities. The ELNs need to know the complete metainfo hierarchy
// to e.g. show the buttons for adding new sections, and this becomes quite unwieldy to
// transfer in every API call.
type Window = {
  nomadMetainfo: JSONObject
}

const globalMetainfo = new Metainfo(
  (window as unknown as Window)?.nomadMetainfo || {},
)

export function getSectionDefinition(identifier: string | Section): Section {
  if (typeof identifier === 'object') {
    return identifier
  }
  return globalMetainfo.resolveSectionDef(identifier)
}

export function getInheritingSections(identifier: string | Section): Section[] {
  const definition = getSectionDefinition(identifier)
  if (!definition?.m_ref) {
    return []
  }

  const rawData = globalMetainfo.data as JSONObject
  const allSectionIdentifiers = new Set<string>()
  const visitedObjects = new WeakSet<object>()

  const addSectionDefinitions = (
    container: JSONObject | undefined,
    containerPath?: string,
  ) => {
    if (!container) {
      return
    }
    const sectionDefinitions = (container.section_definitions ||
      []) as JSONObject[]
    sectionDefinitions.forEach((sectionDefinition, index) => {
      const definitionRef =
        (sectionDefinition?.m_ref as string | undefined) ||
        (containerPath
          ? `${containerPath}/section_definitions/${index}`
          : undefined)
      if (definitionRef) {
        allSectionIdentifiers.add(definitionRef)
      }
    })
  }

  const collectFlatSectionDefinitions = (value: JSONValue) => {
    if (!isObject(value)) {
      return
    }
    if (visitedObjects.has(value)) {
      return
    }
    visitedObjects.add(value)

    Object.entries(value as JSONObject).forEach(([key, child]) => {
      if (isObject(child)) {
        const childObject = child as JSONObject
        if (
          childObject.m_def === sectionMDef ||
          (Array.isArray(childObject.base_sections) &&
            Array.isArray(childObject.quantities) &&
            Array.isArray(childObject.sub_sections))
        ) {
          allSectionIdentifiers.add(key)
        }
        collectFlatSectionDefinitions(child)
      } else if (Array.isArray(child)) {
        child.forEach((item) =>
          collectFlatSectionDefinitions(item as JSONValue),
        )
      }
    })
  }

  addSectionDefinitions(
    rawData.definitions as JSONObject | undefined,
    'definitions',
  )
  ;(((rawData.packages as JSONValue[]) || []) as JSONObject[]).forEach(
    (pkg, index) => {
      addSectionDefinitions(pkg, `packages/${index}`)
    },
  )
  collectFlatSectionDefinitions(rawData)

  const inheritingSections = Array.from(allSectionIdentifiers)
    .map((sectionIdentifier) =>
      globalMetainfo.resolveSectionDef(sectionIdentifier),
    )
    .filter(
      (section, index, sections) =>
        section?.m_ref &&
        section.m_ref !== definition.m_ref &&
        section.all_base_sections?.some(
          (baseSection) => baseSection.m_ref === definition.m_ref,
        ) &&
        sections.findIndex((item) => item.m_ref === section.m_ref) === index,
    )

  return inheritingSections
}
