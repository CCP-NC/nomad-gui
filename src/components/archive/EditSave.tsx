import {Button, Tooltip} from '@mui/material'
import {useParams} from '@tanstack/react-router'

import {useArchiveEdit} from '../../api/mutations'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Quantity, Section, SubSection} from '../../utils/metainfo'
import {getPropertyLabel} from '../editor/PropertyEditor'
import {SaveIcon} from '../misc/icons'
import {useSnackbar} from '../snackbar/useSnackbar'
import {isQuantityRequired} from '../values/utils/dynamicComponents'
import {useArchiveChanges, useArchiveProperty} from './useArchive'
import {cleanUpArchiveChanges, serializeArchiveChanges} from './utils'

export function getMissingRequiredQuantities(
  section: MSectionResponse,
  definition = section.m_def as Section,
): string[] {
  const missing: string[] = []
  if (!definition || !section || typeof section !== 'object') return missing

  const quantitiesByName: Record<string, Quantity> = {}
  for (const [name, property] of Object.entries(
    definition.all_quantities || {},
  )) {
    quantitiesByName[name] = property
  }
  for (const property of definition.quantities || []) {
    quantitiesByName[property.name] = property
  }

  const requiredQuantities =
    Object.values(quantitiesByName).filter(isQuantityRequired)

  for (const property of requiredQuantities) {
    const value = section[property.name]
    if (value === undefined || value === null || value === '') {
      missing.push(getPropertyLabel(property.name, property))
    }
  }
  return missing
}

export default function EditSave() {
  const {entryId, _splat: path} = useParams({strict: false})
  const {changeStack, clearChangeStack} = useArchiveChanges()
  // The overview route displays the data section without an archive path.
  const currentSectionPath = path || 'data'
  const {value: currentSection, getDefinition} =
    useArchiveProperty<MSectionResponse>(currentSectionPath)
  const currentSectionDefinition =
    (typeof currentSection?.m_def === 'object' &&
    currentSection.m_def !== null &&
    Array.isArray((currentSection.m_def as Section).quantities)
      ? (currentSection.m_def as Section)
      : undefined) ||
    ((getDefinition() as SubSection | undefined)?.sub_section as
      | Section
      | undefined)
  const {showSnackbar} = useSnackbar()
  const {mutateAsync: saveChanges, isPending} = useArchiveEdit(
    entryId as string,
    {onSaveConfirmed: clearChangeStack},
  )

  const save = async () => {
    const missingRequiredQuantities = currentSection
      ? getMissingRequiredQuantities(currentSection, currentSectionDefinition)
      : []
    if (missingRequiredQuantities.length > 0) {
      showSnackbar(
        `Changes cannot be saved. ${missingRequiredQuantities.length} ${missingRequiredQuantities.length === 1 ? 'required quantity is' : 'required quantities are'} missing.`,
        {variant: 'error'},
      )
      return
    }

    const cleanedChanges = cleanUpArchiveChanges(changeStack)
    const apiChanges = serializeArchiveChanges(cleanedChanges)
    await saveChanges(apiChanges)
  }

  return (
    <Tooltip
      title={
        changeStack.length === 0
          ? 'No changes to save'
          : isPending
            ? 'Saving changes...'
            : 'Save changes to archive'
      }
    >
      <span>
        <Button
          disabled={changeStack.length === 0 || isPending}
          variant='contained'
          onClick={() => void save()}
          startIcon={<SaveIcon />}
        >
          Save
        </Button>
      </span>
    </Tooltip>
  )
}
