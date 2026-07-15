import {ENV} from '../../../utils/env'
import {
  Section,
  getInheritingSections,
  getSectionDefinitionId,
  sectionMDef,
} from '../../../utils/metainfo'
import useArchive from '../../archive/useArchive'
import {SectionSelectOptions} from '../../navigation/useSelect'
import Reference, {DynamicReferenceProps, ReferenceProps} from './Reference'
import {
  getChoiceDefinitions,
  resolveDefinition,
  toQualifiedNameFromMetainfoRef,
} from './Reference.utils'

export type SectionReferenceProps = ReferenceProps &
  Omit<SectionSelectOptions, 'entity'> & {
    referencedDefinition?: Section
  }

export type DynamicSectionReferenceProps = DynamicReferenceProps &
  Omit<SectionSelectOptions, 'entity'> & {
    referencedDefinition?: Section
  }

/**
 * A primitive for displaying and editing references to sections.
 */
export default function SectionReference({
  sectionDefinition,
  referencedDefinition,
  ...referenceProps
}: SectionReferenceProps) {
  const archive = useArchive()

  // referencedDefinition is often a partial section description from the metainfo.
  // We resolve it and fall back to the schema's sectionDefinition if needed.
  const resolvedDefinition = resolveDefinition(
    referencedDefinition || sectionDefinition,
  )
  const hasUsableResolvedDefinition =
    !!resolvedDefinition?.name && resolvedDefinition.m_def !== sectionMDef

  const definitionChoices = hasUsableResolvedDefinition
    ? getChoiceDefinitions(resolvedDefinition, getInheritingSections)
    : undefined

  const sectionQualifiedName =
    (resolvedDefinition?.m_raw?.qualified_name as string | undefined) ||
    (resolvedDefinition?.m_raw?.qualifiedName as string | undefined) ||
    (resolvedDefinition?.m_raw?._qualifiedName as string | undefined) ||
    toQualifiedNameFromMetainfoRef(
      resolvedDefinition?.m_def,
      resolvedDefinition?.name,
    ) ||
    undefined

  const selectOptions = {
    entity: 'section',
    sectionDefinition: hasUsableResolvedDefinition
      ? resolvedDefinition.m_def
      : sectionDefinition,
    ...(sectionQualifiedName ? {sectionQualifiedName} : {}),
  } satisfies SectionSelectOptions

  const baseUrl = ENV.API_URL?.replace(/\/+$/, '')
  const initialPath = `${baseUrl}/uploads/${archive?.entry?.upload_id}/archive/${archive?.entry?.entry_id}`

  const createDefinition =
    definitionChoices?.[0]?.createDefinition || sectionDefinition
  const canCreateReference = Boolean(
    createDefinition && definitionChoices?.length,
  )

  return (
    <Reference
      {...referenceProps}
      selectOptions={selectOptions}
      initialPath={initialPath}
      createTarget={
        canCreateReference
          ? {
              definitionUrl: createDefinition as string,
              createDefinition: createDefinition as string,
              definitionId: resolvedDefinition
                ? getSectionDefinitionId(resolvedDefinition)
                : undefined,
              currentProjectId: archive?.entry?.upload_id,
              archivePath: 'data',
              definitionChoices,
            }
          : undefined
      }
    />
  )
}
