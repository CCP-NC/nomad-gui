import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Tooltip,
  Typography,
} from '@mui/material'
import {isEmpty, isNil} from 'lodash'
import {useCallback, useMemo} from 'react'

import {getOptions} from '../../legacy/utils'
import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Quantity as QuantityDefinition,
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
  quantityMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import {getPropertyLabel} from '../editor/PropertyEditor'
import QuantityEditor from '../editor/QuantityEditor'
import SubSectionNavEditor from '../editor/SubSectionNavEditor'
import ErrorBoundary from '../misc/ErrorBoundary'
import {ArrowBackIcon, CodeIcon} from '../misc/icons'
import {PageTitle} from '../page/Page'
import useRoute from '../routing/useRoute'
import {TableActions} from '../table/TableActions'
import EditRedo from './EditRedo'
import EditSave from './EditSave'
import EditUndo from './EditUndo'
import PreviewButton from './PreviewButton'
import SectionProvider from './SectionProvider'
import {useArchiveProperty} from './useArchive'
import {parseSectionPath} from './utils'

type SubSectionProps = {
  definition: SubSectionDefinition
  editable?: boolean
  disableUnavailable?: boolean
}

function SubSection({
  definition,
  editable = false,
  disableUnavailable = true,
}: SubSectionProps) {
  return (
    <SubSectionNavEditor
      layout={{
        label: getPropertyLabel(definition.name),
        type: 'subSectionNav',
        property: definition.name,
        editable,
        disableUnavailable,
      }}
    />
  )
}

type QuantityProps = {
  definition: QuantityDefinition
  editable?: boolean
  disableUnavailable?: boolean
  divider?: React.ReactNode
}

function Quantity({
  definition,
  editable = false,
  divider = null,
}: QuantityProps) {
  return (
    <>
      {divider}
      <QuantityEditor
        layout={{
          type: 'quantity',
          property: definition.name,
          editable: editable,
        }}
      />
    </>
  )
}

export type SectionProps = {
  /**
   * Whether the user has write permissions to this section.
   */
  writable?: boolean
  /**
   * Whether this section has been marked as editable through the annotations.
   */
  editable?: boolean
  path: string
  disableUnavailable?: boolean
}

/**
 * Returns whether the given quantity definition is editable in the GUI.
 * @param definition
 * @returns boolean
 */
function getIsQuantityEditable(definition: QuantityDefinition) {
  return (
    !!definition.m_annotations?.eln &&
    definition?.m_annotations?.display?.[0]?.editable !== false
  )
}

export default function Section({
  path,
  writable = false,
  editable = false,
  disableUnavailable = true,
}: SectionProps) {
  const {location, navigate} = useRoute()
  const {value, loading} = useArchiveProperty<MSectionResponse>(path)
  const definition = value?.m_def as SectionDefinition
  const empty = isNil(value) || isEmpty(value)

  const handleBack = useCallback(() => {
    const parts = parseSectionPath(location)
    const parentPath = parts[parts.length - 2]?.path || ''
    navigate({path: parentPath})
  }, [navigate, location])

  // Get all property definitions that should be visible based the definitions and
  // annotations. Also resolves whether the quantity should be editable.
  const allVisibleProperties = useMemo(() => {
    if (loading || empty) return []
    const properties = definition?.m_annotations?.eln?.[0]?.properties
    const display = definition?.m_annotations?.display?.[0]
    const hide = definition?.m_annotations?.eln?.[0]?.hide || []
    const allProperties = Object.keys(definition.all_properties)
    const visibleList = getOptions(properties?.visible, allProperties)
    const editableList = getOptions(properties?.editable, allProperties)
    let filteredProperties = Object.values(definition.all_properties)

    // Filter based on visibility annotations
    filteredProperties = filteredProperties.filter((property) =>
      visibleList.includes(property.name),
    )
    filteredProperties = filteredProperties.filter(
      (property) =>
        !(
          hide.includes(property.name) ||
          property?.m_annotations?.display?.[0]?.visible === false
        ),
    )

    // Sort based on the order annotation, with unspecified properties at the end
    const order = properties?.order || display?.order || []
    const reversedOrder = [...order].reverse()
    filteredProperties.sort(
      (a, b) =>
        reversedOrder.indexOf(b.name) - reversedOrder.indexOf(a.name) ||
        (a.m_parent_index || 0) - (b.m_parent_index || 0),
    )

    // Add information about editability
    return filteredProperties.map((property) => ({
      definition: property,
      editable:
        property.m_def === quantityMDef
          ? editable &&
            getIsQuantityEditable(property as QuantityDefinition) &&
            (properties?.editable ? editableList.includes(property.name) : true)
          : editable,
    }))
  }, [definition, loading, empty, editable])

  // Get all quantities that should be shown based on the presence of data and the
  // editability.
  const visibleQuantities = useMemo(() => {
    if (loading || empty) return []
    let quantities = allVisibleProperties.filter(
      (quantity) =>
        quantity.definition.m_def === quantityMDef &&
        path !== '' &&
        quantity.definition.name !== 'processing_logs',
    )
    if (!editable && disableUnavailable) {
      quantities = quantities.filter(
        (quantity) => !isNil(value[quantity.definition.name]),
      )
    }
    return quantities
  }, [
    editable,
    disableUnavailable,
    value,
    loading,
    empty,
    allVisibleProperties,
    path,
  ])

  // Get all subsections that should be shown based on the presence of data and the
  // editability.
  const visibleSubSections = useMemo(() => {
    if (loading || empty) return []
    let subSections = allVisibleProperties.filter(
      (subSection) => subSection.definition.m_def === subSectionMDef,
    )
    if (!editable && disableUnavailable) {
      subSections = subSections.filter((subSection) => {
        const sub = value[subSection.definition.name]

        // The `data` subsection at the root is always shown even when the parent is not
        // editable.
        if (path === '' && subSection.definition.name === 'data') return true

        // Hide all empty subsections when parent is not editable
        return (
          !isNil(sub) &&
          Object.keys(sub as object).some((key) => key !== 'm_def')
        )
      })
    }
    return subSections
  }, [
    editable,
    disableUnavailable,
    path,
    value,
    loading,
    empty,
    allVisibleProperties,
  ])

  if (loading) return 'Loading...'

  return (
    <>
      <TableActions
        title={<PageTitle title={definition?.name} sx={{mt: 0, mb: 0}} />}
        secondaryActions={
          <>
            {writable && (
              <>
                <PreviewButton />
                <EditUndo />
                <EditRedo />
                <EditSave />
              </>
            )}
            <Tooltip title='View JSON'>
              <Button variant='outlined'>
                <CodeIcon />
              </Button>
            </Tooltip>
            <Tooltip title='Go to parent section'>
              <span>
                <Button
                  variant='outlined'
                  onClick={handleBack}
                  disabled={path === ''}
                >
                  <ArrowBackIcon />
                </Button>
              </span>
            </Tooltip>
          </>
        }
      ></TableActions>
      <Card sx={{width: '100%'}}>
        <CardContent sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 0,
            }}
          >
            {visibleSubSections.length === 0 &&
              visibleQuantities.length === 0 && (
                <Typography>Empty section</Typography>
              )}
            {definition?.name !== 'EntryArchive' &&
              visibleQuantities.length > 0 && (
                <ErrorBoundary>
                  <PageTitle variant='h3' sx={{mt: 0}}>
                    Quantities
                  </PageTitle>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      paddingLeft: 1.5,
                    }}
                  >
                    <SectionProvider path={path}>
                      {visibleQuantities.map((quantity) => (
                        <Box key={quantity.definition.name}>
                          <ErrorBoundary>
                            <Quantity
                              definition={
                                quantity.definition as QuantityDefinition
                              }
                              editable={quantity.editable}
                              divider={<Divider sx={{mt: 0.5, mb: 0.5}} />}
                            />
                          </ErrorBoundary>
                        </Box>
                      ))}
                    </SectionProvider>
                    {visibleSubSections.length !== 0 &&
                      visibleQuantities.length !== 0 && (
                        <Divider sx={{my: 1}}></Divider>
                      )}
                  </Box>
                </ErrorBoundary>
              )}
            {visibleSubSections.length > 0 && (
              <ErrorBoundary>
                <PageTitle variant='h3' sx={{mt: 0}}>
                  Subsections
                </PageTitle>
                <Box sx={{display: 'flex', flexDirection: 'column', gap: 1}}>
                  <SectionProvider path={path}>
                    {visibleSubSections.map((subSection) => (
                      <ErrorBoundary key={subSection.definition.name}>
                        <SubSection
                          definition={
                            subSection.definition as SubSectionDefinition
                          }
                          editable={subSection.editable}
                          disableUnavailable={disableUnavailable}
                        />
                      </ErrorBoundary>
                    ))}
                  </SectionProvider>
                </Box>
              </ErrorBoundary>
            )}
          </Box>
        </CardContent>
      </Card>
    </>
  )
}
