import {useEffect, useMemo, useState} from 'react'

import {
  MSectionResponse,
  Section,
  SubSection as SubSectionDefinition,
  getInheritingSections,
  getSectionDefinitionId,
} from '../../utils/metainfo'
import {isEffectivelyEmptySection} from './utils'

export interface UseSubSectionSchemaProps {
  value: MSectionResponse | undefined
  getDefinition: () => unknown
  change: (action: 'upsert' | 'remove', value: MSectionResponse) => void
  canEditSchema?: boolean
  isBrowsing?: boolean
  onIsBrowsingChange?: (isBrowsing: boolean) => void
  archivePath?: string
}

export function useSubSectionSchema({
  value,
  getDefinition,
  change,
  canEditSchema = false,
  isBrowsing,
  onIsBrowsingChange,
  archivePath,
}: UseSubSectionSchemaProps) {
  let propertyDefinition: SubSectionDefinition | undefined
  try {
    propertyDefinition = getDefinition() as SubSectionDefinition
  } catch {
    propertyDefinition = undefined
  }

  const baseDefinition = propertyDefinition?.sub_section as Section | undefined
  // This is the definition that should be actually used. Note that the m_def should
  // already be resolved at this point: no need to re-resolve it.
  const runtimeDefinition = (value?.m_def || baseDefinition) as Section
  // Get all sections that inherit from the base definition to show as choices for the
  // user.
  const inheritingSectionChoices = useMemo(() => {
    if (!baseDefinition) return []
    // We don't show the dialog for the data section because it doesn't make sense to
    // change it here.
    if (archivePath === 'data') return [baseDefinition]
    return [baseDefinition, ...getInheritingSections(baseDefinition)]
  }, [baseDefinition, archivePath])

  const selectedDefinitionRef = runtimeDefinition?.m_def || ''
  const baseDefinitionRef = baseDefinition?.m_def || ''

  const canSwitchSubtype =
    canEditSchema &&
    !!value &&
    !!baseDefinition &&
    inheritingSectionChoices.length > 1

  const hasEnteredData = !!value && !isEffectivelyEmptySection(value)
  const hasStoredSubtypeSelection =
    !!value?.m_def ||
    (!!selectedDefinitionRef &&
      !!baseDefinitionRef &&
      selectedDefinitionRef !== baseDefinitionRef)
  const shouldPromptSchemaSelection =
    canSwitchSubtype && !hasEnteredData && !hasStoredSubtypeSelection

  const [internalIsBrowsing, setInternalIsBrowsing] = useState(
    shouldPromptSchemaSelection,
  )
  const isBrowsingSubtype =
    isBrowsing !== undefined ? isBrowsing : internalIsBrowsing
  const setIsBrowsingSubtype = onIsBrowsingChange || setInternalIsBrowsing

  const [schemaMenuAnchor, setSchemaMenuAnchor] = useState<HTMLElement | null>(
    null,
  )
  const [pendingDefinition, setPendingDefinition] = useState<Section | null>(
    null,
  )
  const [isPendingBrowsing, setIsPendingBrowsing] = useState(false)

  useEffect(() => {
    if (!canSwitchSubtype) {
      setIsBrowsingSubtype(false)
      setSchemaMenuAnchor(null)
      setPendingDefinition(null)
      setIsPendingBrowsing(false)
      return
    }
    if (shouldPromptSchemaSelection) {
      setIsBrowsingSubtype(true)
    }
  }, [canSwitchSubtype, shouldPromptSchemaSelection, setIsBrowsingSubtype])

  const applySubtypeChange = (definition: Section) => {
    const definitionId = getSectionDefinitionId(definition)
    change('upsert', {
      m_def: definition,
      ...(definitionId ? {m_def_id: definitionId} : {}),
    })
    setPendingDefinition(null)
    setIsPendingBrowsing(false)
    setIsBrowsingSubtype(true)
  }

  const handleSchemaMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    if (!isBrowsingSubtype && hasEnteredData) {
      setIsPendingBrowsing(true)
      return
    }
    setIsBrowsingSubtype(true)
    setSchemaMenuAnchor(event.currentTarget)
  }

  const handleSchemaMenuClose = () => {
    setSchemaMenuAnchor(null)
  }

  const handleSubtypeChoice = (definition: Section) => {
    handleSchemaMenuClose()
    if (definition.m_def === selectedDefinitionRef) {
      return
    }
    if (hasEnteredData) {
      setPendingDefinition(definition)
      return
    }
    applySubtypeChange(definition)
  }

  const confirmPendingBrowsing = () => {
    setPendingDefinition(null)
    setIsPendingBrowsing(false)
    setIsBrowsingSubtype(true)
  }

  return {
    isBrowsingSubtype,
    setIsBrowsingSubtype,
    schemaMenuAnchor,
    pendingDefinition,
    setPendingDefinition,
    isPendingBrowsing,
    setIsPendingBrowsing,
    runtimeDefinition,
    inheritingSectionChoices,
    selectedDefinitionRef,
    canSwitchSubtype,
    hasEnteredData,
    handleSchemaMenuOpen,
    handleSchemaMenuClose,
    handleSubtypeChoice,
    applySubtypeChange,
    confirmPendingBrowsing,
  }
}
