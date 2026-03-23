import {ENV} from '../../../utils/env'
import useArchive from '../../archive/useArchive'
import {SectionSelectOptions} from '../../navigation/useSelect'
import Reference, {DynamicReferenceProps, ReferenceProps} from './Reference'

export type SectionReferenceProps = ReferenceProps &
  Omit<SectionSelectOptions, 'entity'>

export type DynamicSectionReferenceProps = DynamicReferenceProps &
  Omit<SectionSelectOptions, 'entity'>

/**
 * A primitive for displaying and editing references to sections.
 */
export default function SectionReference({
  sectionDefinition,
  ...referenceProps
}: SectionReferenceProps) {
  const archive = useArchive()

  const selectOptions = {
    entity: 'section',
    sectionDefinition,
  } satisfies SectionSelectOptions

  const initialPath = `${ENV.API_URL?.replace(/\/+$/, '')}/uploads/${archive?.entry?.upload_id}/archive/${archive?.entry?.entry_id}`

  return (
    <Reference
      {...referenceProps}
      selectOptions={selectOptions}
      initialPath={initialPath}
    />
  )
}
