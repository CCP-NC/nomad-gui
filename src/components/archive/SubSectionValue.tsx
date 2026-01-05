import {Box, Divider, Typography} from '@mui/material'
import {isEmpty, isNil} from 'lodash-es'
import {useMemo} from 'react'

import {getOptions} from '../../legacy/utils'
import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Quantity as QuantityDefinition,
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
  plotlyFigureQuantityMDef,
  quantityMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import {getPropertyLabel} from '../editor/PropertyEditor'
import QuantityEditor from '../editor/QuantityEditor'
import SubSectionNavEditor from '../editor/SubSectionNavEditor'
import {LayoutItem} from '../layout/Layout'
import ErrorBoundary from '../misc/ErrorBoundary'
import {PageTitle} from '../page/Page'
import PlotSectionFigure from '../plot/PlotSectionFigure'
import SectionProvider from './SectionProvider'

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
  const layout = useMemo<LayoutItem>(
    () => ({
      type: 'quantity',
      property: definition.name,
      editable: editable,
    }),
    [editable, definition.name],
  )

  return (
    <>
      {divider}
      <QuantityEditor layout={layout} />
    </>
  )
}

export type SectionProps = {
  /**
   * Whether this section has been marked as editable through the annotations.
   */
  editable?: boolean
  writable?: boolean
  definition: SectionDefinition
  value: MSectionResponse | undefined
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

export default function SubSectionValue({
  definition,
  value,
  editable = false,
  writable = false,
  path,
  disableUnavailable = true,
}: SectionProps) {
  const empty = isNil(value) || isEmpty(value)

  // Get all property definitions that should be visible based the definitions and
  // annotations. Also resolves whether the quantity should be editable.
  const allVisibleProperties = useMemo(() => {
    if (empty) return []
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
          ? writable &&
            editable &&
            getIsQuantityEditable(property as QuantityDefinition) &&
            (properties?.editable ? editableList.includes(property.name) : true)
          : writable && editable,
    }))
  }, [definition, empty, editable, writable])

  // Get all quantities that should be shown based on the presence of data and the
  // editability.
  const visibleQuantities = useMemo(() => {
    if (empty) return []
    let quantities = allVisibleProperties.filter(
      (quantity) =>
        (quantity.definition.m_def === quantityMDef ||
          quantity.definition.m_def === plotlyFigureQuantityMDef) &&
        path !== '' &&
        quantity.definition.name !== 'processing_logs',
    )
    if ((!editable || !writable) && disableUnavailable) {
      quantities = quantities.filter(
        (quantity) => !isNil(value[quantity.definition.name]),
      )
    }
    return quantities
  }, [
    editable,
    writable,
    disableUnavailable,
    value,
    empty,
    allVisibleProperties,
    path,
  ])

  // Get all subsections that should be shown based on the presence of data and the
  // editability.
  const visibleSubSections = useMemo(() => {
    if (empty) return []
    let subSections = allVisibleProperties.filter(
      (subSection) => subSection.definition.m_def === subSectionMDef,
    )
    if ((!editable || !writable) && disableUnavailable) {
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
    writable,
    disableUnavailable,
    path,
    value,
    empty,
    allVisibleProperties,
  ])

  return (
    <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 0,
        }}
      >
        {visibleSubSections.length === 0 && visibleQuantities.length === 0 && (
          <Typography>Empty section</Typography>
        )}
        {value && definition?.name == 'PlotlyFigure' && (
          <PlotSectionFigure value={value} definition={definition} />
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
                          definition={quantity.definition as QuantityDefinition}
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
                      definition={subSection.definition as SubSectionDefinition}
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
    </Box>
  )
}
