import {
  Box,
  FormControl,
  FormLabel,
  MenuItem,
  Skeleton,
  TextField,
  Typography,
} from '@mui/material'
import {useMemo} from 'react'

import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
  getInheritingSections,
} from '../../utils/metainfo'
import SubSectionValue from '../archive/SubSectionValue'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {AbstractItem, LayoutItem} from '../layout/Layout'

export type SubSection = AbstractItem & {
  type: 'sub_section'
  property: string
}

function getDefinitionChoiceLabel(section: SectionDefinition) {
  const displaySection = section as SectionDefinition & {
    more?: {label?: string}
    label?: string
  }
  return displaySection.more?.label || displaySection.label || section.name
}

function isEffectivelyEmptySection(value: MSectionResponse | undefined) {
  if (!value) {
    return false
  }
  return Object.keys(value).every((key) =>
    ['m_def', 'm_def_id', 'm_request'].includes(key),
  )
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

  // This is the definition that is specified in the schema
  const baseDefinition = propertyDefinition?.sub_section as
    | SectionDefinition
    | undefined

  // This is the definition that should be actually used. Note that the m_def should
  // already be resolved at this point: no need to re-resolve it.
  const runtimeDefinition = (sectionValue?.m_def ||
    baseDefinition) as SectionDefinition

  // Get all sections that inherit from the base definition to show as choices for the
  // user.
  const inheritingSectionChoices = useMemo(() => {
    if (!baseDefinition) return []
    // We don't show the dialog for the data section because it doesn't make sense to
    // change it here.
    if (path === 'data') return [baseDefinition]

    return [baseDefinition, ...getInheritingSections(baseDefinition)]
  }, [baseDefinition, path])

  // Get the selected definition
  const selectedDefinitionRef = runtimeDefinition?.m_def || ''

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
            <FormLabel>Multiple specific sections are available</FormLabel>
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
                  (choice) => choice.m_def === event.target.value,
                )
                if (!selectedDefinition || !baseDefinition) return
                change('upsert', {m_def: selectedDefinition})
              }}
            >
              {inheritingSectionChoices.map((choice) => (
                <MenuItem key={choice.m_def} value={choice.m_def}>
                  {getDefinitionChoiceLabel(choice)}
                </MenuItem>
              ))}
            </TextField>
          </FormControl>
        </Box>
      )}
      {sectionValue && runtimeDefinition && (
        <SubSectionValue
          editable={editable}
          writable={writable}
          definition={runtimeDefinition}
          value={sectionValue}
          path={sectionPath}
        />
      )}
    </>
  )
}
