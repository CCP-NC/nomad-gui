import {
  Box,
  FormControl,
  FormHelperText,
  MenuItem,
  Skeleton,
  TextField,
  Typography,
} from '@mui/material'
import {useMemo} from 'react'

import {MDefResponse, MSectionResponse} from '../../models/graphResponseModels'
import {
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
  getInheritingSections,
  getSectionDefinition,
} from '../../utils/metainfo'
import SubSectionValue from '../archive/SubSectionValue'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {AbstractItem, LayoutItem} from '../layout/Layout'

export type SubSection = AbstractItem & {
  type: 'sub_section'
  property: string
}

function hasRenderableProperties(definition: SectionDefinition | undefined) {
  return !!definition && Object.keys(definition.all_properties || {}).length > 0
}

function getDefinitionChoiceLabel(section: SectionDefinition) {
  const displaySection = section as SectionDefinition & {
    more?: {label?: string}
    label?: string
  }
  return displaySection.more?.label || displaySection.label || section.name
}

/**
 * Finds the best matching choice for a runtime/base definition by preferring
 * stable metainfo refs and falling back to section name matching.
 */
function getDefinitionChoiceMatch(
  choices: SectionDefinition[],
  target?: SectionDefinition,
) {
  if (!target) {
    return undefined
  }

  const byRef = target.m_ref
    ? choices.find((choice) => choice.m_ref === target.m_ref)
    : undefined
  if (byRef) {
    return byRef
  }

  return choices.find((choice) => choice.name === target.name)
}

function createSubSectionPayload(
  baseDefinition: SectionDefinition,
  selectedDefinition: SectionDefinition,
) {
  const definitionId = (
    selectedDefinition as {m_raw?: {definition_id?: string}}
  )?.m_raw?.definition_id
  return baseDefinition.m_ref === selectedDefinition.m_ref
    ? ({} as MSectionResponse)
    : ({
        m_def: selectedDefinition,
        ...(definitionId ? {m_def_id: definitionId} : {}),
      } as MSectionResponse)
}

function isEffectivelyEmptySection(value: MSectionResponse | undefined) {
  if (!value) {
    return false
  }
  return Object.keys(value).every((key) =>
    ['m_def', 'm_def_id', 'm_request'].includes(key),
  )
}

function resolveRuntimeDefinition(
  runtimeMDef: MSectionResponse['m_def'] | undefined,
): SectionDefinition | undefined {
  if (!runtimeMDef) {
    return undefined
  }
  if (typeof runtimeMDef === 'string') {
    return getSectionDefinition(runtimeMDef)
  }

  const definition = runtimeMDef as SectionDefinition
  if (hasRenderableProperties(definition)) {
    return definition
  }

  const runtimeDef = runtimeMDef as MDefResponse
  const runtimeIdentifier =
    definition.m_ref ||
    runtimeDef.m_def_id ||
    (typeof runtimeDef.m_def === 'string' ? runtimeDef.m_def : undefined)

  if (!runtimeIdentifier) {
    return definition
  }

  return getSectionDefinition(runtimeIdentifier)
}

/**
 * Renders all sections in a sub section including actions to modify
 * the sub section. Uses SectionEditor to render each sub section.
 */
export default function SubSectionEditor({
  layout,
  writable = true,
}: {
  layout: LayoutItem
  writable?: boolean
}) {
  const {property, editable = true} = layout as SubSection
  const path = useSubSectionPath(property)
  const {value, loading, getDefinition, change} = useArchiveProperty<
    MSectionResponse | MSectionResponse[] | undefined,
    SubSectionDefinition
  >(path)
  const singleRepeatedValue =
    Array.isArray(value) && value.length === 1 ? value[0] : undefined
  const sectionValue = Array.isArray(value) ? singleRepeatedValue : value
  const sectionPath = Array.isArray(value) ? `${path}/0` : path

  let propertyDefinition: SubSectionDefinition | undefined
  try {
    propertyDefinition = getDefinition()
  } catch {
    propertyDefinition = undefined
  }
  const baseDefinition = propertyDefinition?.sub_section as
    | SectionDefinition
    | undefined
  const runtimeDefinition = useMemo(
    () => resolveRuntimeDefinition(sectionValue?.m_def),
    [sectionValue?.m_def],
  )
  const definition = (
    hasRenderableProperties(runtimeDefinition)
      ? runtimeDefinition
      : baseDefinition || runtimeDefinition
  ) as SectionDefinition
  const inheritingSectionChoices = useMemo(() => {
    if (!baseDefinition) {
      return []
    }
    const resolvedBaseDefinition = getSectionDefinition(baseDefinition)
    return [
      resolvedBaseDefinition,
      ...getInheritingSections(resolvedBaseDefinition),
    ]
  }, [baseDefinition])
  const selectedDefinitionRef = useMemo(() => {
    const runtimeChoice = getDefinitionChoiceMatch(
      inheritingSectionChoices,
      runtimeDefinition,
    )
    if (runtimeChoice) {
      return runtimeChoice.m_ref
    }

    const baseChoice = getDefinitionChoiceMatch(
      inheritingSectionChoices,
      baseDefinition,
    )
    if (baseChoice) {
      return baseChoice.m_ref
    }

    return inheritingSectionChoices[0]?.m_ref || ''
  }, [baseDefinition, inheritingSectionChoices, runtimeDefinition])
  const canSwitchSubtype =
    editable &&
    writable &&
    !!sectionValue &&
    !!baseDefinition &&
    inheritingSectionChoices.length > 1
  const canEditSubtype =
    canSwitchSubtype && isEffectivelyEmptySection(sectionValue)

  // The quantity definition is not available until the data (which holds the
  // m_def) is loaded. This means we cannot create a default component spec here
  // to compute the right skeleton height and have to render with a standard size.
  if (loading) {
    return (
      <Skeleton
        variant='rounded'
        component='div'
        width={'100%'}
        height={'100px'}
      />
    )
  }

  return (
    <>
      {canEditSubtype && (
        <Box sx={{mb: 2, pl: 1.5}}>
          <Typography variant='h3'>Section schema</Typography>
          <FormControl fullWidth>
            <FormHelperText>
              Multiple specific sections are available
            </FormHelperText>
            <TextField
              select
              size='small'
              variant='filled'
              fullWidth
              label='Select a section'
              value={selectedDefinitionRef}
              disabled={!canEditSubtype}
              onChange={(event) => {
                const selectedDefinition = inheritingSectionChoices.find(
                  (choice) => choice.m_ref === event.target.value,
                )
                if (!selectedDefinition || !baseDefinition) {
                  return
                }
                change(
                  'upsert',
                  createSubSectionPayload(
                    baseDefinition,
                    selectedDefinition,
                  ) as MSectionResponse | MSectionResponse[],
                )
              }}
            >
              {inheritingSectionChoices.map((choice) => (
                <MenuItem key={choice.m_ref} value={choice.m_ref}>
                  {getDefinitionChoiceLabel(choice)}
                </MenuItem>
              ))}
            </TextField>
          </FormControl>
        </Box>
      )}
      {sectionValue && definition && (
        <SubSectionValue
          editable={editable}
          writable={writable}
          definition={definition}
          value={sectionValue}
          path={sectionPath}
        />
      )}
    </>
  )
}
