import {Alert, AlertTitle, Skeleton} from '@mui/material'

import {MSectionResponse} from '../../models/graphResponseModels'
import {SubSection as SubSectionDefinition} from '../../utils/metainfo'
import SubSectionValue from '../archive/SubSectionValue'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {AbstractItem, LayoutItem} from '../layout/Layout'
import {SubSectionSchemaSwitcher} from './SubSectionSchemaSwitcher'
import {useSubSectionSchema} from './useSubSectionSchema'

export type SubSection = AbstractItem & {
  type: 'sub_section'
  property: string
}

export interface SubSectionEditorProps {
  layout: LayoutItem
  writable?: boolean
  isBrowsing?: boolean
  onIsBrowsingChange?: (isBrowsing: boolean) => void
  showSchemaNotice?: boolean
  technicalView?: boolean
}

/**
 * Renders all sections in a sub section including actions to modify
 * the sub section. Uses SectionEditor to render each sub section.
 */
export default function SubSectionEditor({
  layout,
  writable = true,
  isBrowsing,
  onIsBrowsingChange,
  showSchemaNotice = true,
  technicalView = false,
}: SubSectionEditorProps) {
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

  const {
    isBrowsingSubtype,
    schemaMenuAnchor,
    pendingDefinition,
    setPendingDefinition,
    isPendingBrowsing,
    setIsPendingBrowsing,
    runtimeDefinition,
    inheritingSectionChoices,
    selectedDefinitionRef,
    canSwitchSubtype,
    handleSchemaMenuClose,
    handleSubtypeChoice,
    applySubtypeChange,
    confirmPendingBrowsing,
  } = useSubSectionSchema({
    value: sectionValue,
    getDefinition,
    change,
    canEditSchema: editable && writable,
    isBrowsing,
    onIsBrowsingChange,
    archivePath: path,
  })

  const sectionWritable = writable && (!canSwitchSubtype || !isBrowsingSubtype)
  const showUnavailableFields = canSwitchSubtype && isBrowsingSubtype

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
      {canSwitchSubtype && (
        <>
          {showSchemaNotice && isBrowsingSubtype && (
            <Alert severity='info' sx={{mb: 2}}>
              <AlertTitle sx={{fontWeight: 'bold'}}>Section schema</AlertTitle>
              Browse available schemas. Fields are read-only until you confirm
              your selection.
            </Alert>
          )}
          <SubSectionSchemaSwitcher
            schemaMenuAnchor={schemaMenuAnchor}
            onSchemaMenuClose={handleSchemaMenuClose}
            inheritingSectionChoices={inheritingSectionChoices}
            selectedDefinitionRef={selectedDefinitionRef}
            onSubtypeChoice={handleSubtypeChoice}
            pendingDefinition={pendingDefinition}
            isPendingBrowsing={isPendingBrowsing}
            onCloseDialog={() => {
              setPendingDefinition(null)
              setIsPendingBrowsing(false)
            }}
            onConfirmBrowsing={confirmPendingBrowsing}
            onApplyChange={applySubtypeChange}
          />
        </>
      )}
      {sectionValue && runtimeDefinition && (
        <SubSectionValue
          editable={editable}
          writable={sectionWritable}
          disableUnavailable={!showUnavailableFields}
          definition={runtimeDefinition}
          technicalView={technicalView}
          value={sectionValue}
          path={sectionPath}
        />
      )}
    </>
  )
}
