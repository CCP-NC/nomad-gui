import {Box, Divider, IconButton, Tooltip, Typography} from '@mui/material'
import {isNil} from 'lodash-es'
import {memo, useEffect, useMemo, useState} from 'react'

import {getOptions} from '../../legacy/utils'
import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Quantity as QuantityDefinition,
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
  hdf5DataTypePackage,
  metainfoDataTypePackage,
} from '../../utils/metainfo'
import {getPropertyLabel} from '../editor/PropertyEditor'
import QuantityEditor from '../editor/QuantityEditor'
import SubSectionNavEditor from '../editor/SubSectionNavEditor'
import {useSectionCreationFocus} from '../editor/sectionCreationFocus'
import {LayoutItem} from '../layout/Layout'
import useLayoutProps from '../layout/useLayoutProps'
import ErrorBoundary from '../misc/ErrorBoundary'
import {SchemaIcon} from '../misc/icons'
import PlotSectionFigure from '../plot/PlotSectionFigure'
import usePlotSection from '../plot/usePlotSection'
import Action from '../values/actions/Action'
import {EditActionsHeader} from './EditActions'
import {useOptionalEdit} from './EditProvider'
import {useSchemaDrawer} from './SchemaDrawerContext'
import SectionInspectActions from './SectionInspectActions'
import SectionProvider from './SectionProvider'

const initialQuantityCount = 8
const quantityBatchSize = 8

function useProgressiveQuantityCount(total: number, resetKey?: unknown) {
  const [state, setState] = useState(() => ({
    key: resetKey,
    count: Math.min(initialQuantityCount, total),
  }))

  let count = state.count
  if (state.key !== resetKey) {
    count = Math.min(initialQuantityCount, total)
    setState({key: resetKey, count})
  }

  useEffect(() => {
    if (count >= total) return

    let cancelled = false
    const schedule =
      typeof window !== 'undefined' && window.requestAnimationFrame
        ? (callback: FrameRequestCallback) =>
            window.requestAnimationFrame(callback)
        : (callback: FrameRequestCallback) =>
            window.setTimeout(() => callback(performance.now()), 0)
    const cancel =
      typeof window !== 'undefined' && window.cancelAnimationFrame
        ? (handle: number) => window.cancelAnimationFrame(handle)
        : (handle: number) => window.clearTimeout(handle)

    const handle = schedule(() => {
      if (cancelled) return
      setState((prev) =>
        prev.key === resetKey
          ? {
              key: resetKey,
              count: Math.min(prev.count + quantityBatchSize, total),
            }
          : prev,
      )
    })

    return () => {
      cancelled = true
      cancel(handle)
    }
  }, [count, total, resetKey])

  return Math.min(count, total)
}

type SubSectionProps = {
  definition: SubSectionDefinition
  editable?: boolean
  disableUnavailable?: boolean
  technicalView?: boolean
}

const SubSection = memo(function SubSection({
  definition,
  editable = false,
  disableUnavailable = true,
  technicalView = false,
}: SubSectionProps) {
  return (
    <SubSectionNavEditor
      layout={{
        label: getPropertyLabel(definition.name, definition, technicalView),
        technicalView,
        type: 'subSectionNav',
        property: definition.name,
        editable,
        disableUnavailable,
      }}
    />
  )
})

type QuantityProps = {
  definition: QuantityDefinition
  editable?: boolean
  technicalView?: boolean
}

const Quantity = memo(function Quantity({
  definition,
  editable = false,
  technicalView = false,
}: QuantityProps) {
  const schemaDrawer = useSchemaDrawer()
  const layout: LayoutItem = {
    type: 'quantity',
    property: definition.name,
    editable: editable,
    technicalView,
  }

  return (
    <>
      <Divider sx={{mt: 0.5, mb: 0.5}} />
      <QuantityEditor
        layout={layout}
        containerActions={
          schemaDrawer && (
            <Action>
              <Tooltip title='View quantity schema'>
                <IconButton
                  size='small'
                  onClick={() => schemaDrawer.openSchemaDrawer(definition)}
                >
                  <SchemaIcon fontSize='small' />
                </IconButton>
              </Tooltip>
            </Action>
          )
        }
      />
    </>
  )
})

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
  technicalView?: boolean
}

/**
 * Returns whether the given quantity definition is editable in the GUI.
 * @param definition
 * @returns boolean
 */
function getIsQuantityEditable(definition: QuantityDefinition) {
  return (
    ((!!definition.m_annotations?.eln &&
      !!definition.m_annotations?.eln?.[0]?.component) ||
      definition.type.type_data === `${metainfoDataTypePackage}.File` ||
      definition.type.type_data === `${hdf5DataTypePackage}.HDF5Reference`) &&
    definition?.m_annotations?.display?.[0]?.editable !== false
  )
}

function PlotlyFigureValue({
  value,
  path,
}: {
  value: MSectionResponse
  path: string
}) {
  const plotSection = usePlotSection(path, value.figure)
  return (
    <PlotSectionFigure
      value={value}
      section={plotSection.value}
      definitions={plotSection.definitions}
    />
  )
}

/**
 * The properties of a section that are visible based on the definition and its
 * annotations, in display order, and whether each one is editable. Subsections
 * are editable if the section is (`editable`, `writable`); they then offer to
 * add and remove sections.
 */
export function getVisibleProperties(
  definition: SectionDefinition | undefined,
  editable: boolean,
  writable: boolean,
) {
  if (!definition) return []
  const properties = definition?.m_annotations?.eln?.[0]?.properties
  const display = definition?.m_annotations?.display?.[0]
  const hide = definition?.m_annotations?.eln?.[0]?.hide || []
  const allPropertiesByName = definition.all_properties || {}
  const allProperties = Object.keys(allPropertiesByName)
  const visibleList = getOptions(
    display?.visible || properties?.visible,
    allProperties,
  )
  const editableList = getOptions(
    display?.editable || properties?.editable,
    allProperties,
  )
  let filteredProperties = Object.values(allPropertiesByName)

  // Filter based on visibility annotations
  filteredProperties = filteredProperties.filter((property) =>
    visibleList.includes(property.name),
  )
  filteredProperties = filteredProperties.filter(
    (property) => !hide.includes(property.name),
  )

  for (const property of Object.values(allPropertiesByName)) {
    const propertyVisible = property?.m_annotations?.display?.[0]?.visible
    if (propertyVisible !== undefined) {
      if (propertyVisible === true) {
        if (!filteredProperties.includes(property)) {
          filteredProperties.push(property)
        }
      } else if (filteredProperties.includes(property)) {
        const index = filteredProperties.indexOf(property)
        if (index > -1) {
          filteredProperties.splice(index, 1)
        }
      }
    }
  }

  // Sort based on the order annotation, with unspecified properties at the end
  const order = display?.order || properties?.order || []
  let visibleProperties = Object.values(allPropertiesByName).filter(
    (property) => filteredProperties.includes(property),
  )
  visibleProperties = visibleProperties.map((property) => {
    if (display?.editable || properties?.editable) {
      return {...property, _isEditable: editableList.includes(property.name)}
    } else {
      return {...property, _isEditable: true}
    }
  })
  visibleProperties = visibleProperties.map((property) => {
    const propertyEditable = property?.m_annotations?.display?.[0]?.editable
    if (propertyEditable !== undefined) {
      return {...property, _isEditable: propertyEditable}
    } else {
      return property
    }
  })
  const reversedOrder = order.toReversed()
  visibleProperties.sort(
    (a, b) =>
      reversedOrder.indexOf(b.name) - reversedOrder.indexOf(a.name) ||
      (a.m_parent_index || 0) - (b.m_parent_index || 0),
  )

  // Add information about editability
  return visibleProperties.map((property) => ({
    definition: property,
    editable:
      property.m_type === 'quantity'
        ? writable &&
          editable &&
          getIsQuantityEditable(property as QuantityDefinition) &&
          (properties?.editable ? editableList.includes(property.name) : true)
        : writable && editable,
  }))
}

export default function SubSectionValue({
  definition,
  value,
  editable = false,
  writable = false,
  path,
  disableUnavailable = true,
  technicalView = false,
}: SectionProps) {
  const missingSection = isNil(value)
  const schemaDrawer = useSchemaDrawer()
  const {registerHeaderAction} = useLayoutProps()
  const edit = useOptionalEdit()
  const showEditActions = path === 'data' && !!edit

  // Layout cards share the Archive browser's edit and inspection controls.
  useEffect(() => {
    if (!registerHeaderAction) return
    registerHeaderAction(
      !missingSection && definition ? (
        <Box
          sx={{display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap'}}
        >
          {showEditActions && (
            <>
              <EditActionsHeader />
              <Divider
                orientation='vertical'
                flexItem
                sx={{mx: 0.5, my: 0.5}}
              />
            </>
          )}
          <SectionInspectActions path={path} definition={definition} />
        </Box>
      ) : null,
    )
    return () => registerHeaderAction(null)
  }, [registerHeaderAction, definition, missingSection, path, showEditActions])

  // Get all property definitions that should be visible based the definitions and
  // annotations. Also resolves whether the quantity should be editable.
  const allVisibleProperties = useMemo(
    () =>
      missingSection
        ? []
        : getVisibleProperties(definition, editable, writable),
    [definition, editable, missingSection, writable],
  )

  // Get all quantities that should be shown based on the presence of data and the
  // editability.
  const visibleQuantities = useMemo(() => {
    if (missingSection) return []
    let quantities = allVisibleProperties.filter(
      (quantity) =>
        quantity.definition.m_type === 'quantity' &&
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
    allVisibleProperties,
    disableUnavailable,
    editable,
    missingSection,
    path,
    value,
    writable,
  ])
  const renderedQuantityCount = useProgressiveQuantityCount(
    visibleQuantities.length,
    path,
  )
  const renderedQuantities = visibleQuantities.slice(0, renderedQuantityCount)

  const containerRef = useSectionCreationFocus({
    path,
    writable,
    ready: renderedQuantityCount === visibleQuantities.length,
  })

  // Get all subsections that should be shown based on the presence of data and the
  // editability.
  const visibleSubSections = useMemo(() => {
    if (missingSection) return []
    let subSections = allVisibleProperties.filter(
      (subSection) => subSection.definition.m_type === 'sub_section',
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
    allVisibleProperties,
    disableUnavailable,
    editable,
    missingSection,
    path,
    value,
    writable,
  ])

  return (
    <Box
      ref={containerRef}
      sx={{display: 'flex', flexDirection: 'column', gap: 2}}
    >
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 0,
        }}
      >
        {missingSection &&
          visibleSubSections.length === 0 &&
          visibleQuantities.length === 0 && (
            <Typography>Empty section</Typography>
          )}
        {value && definition?.name == 'PlotlyFigure' && (
          <PlotlyFigureValue value={value} path={path} />
        )}
        {definition?.name !== 'EntryArchive' &&
          visibleQuantities.length > 0 && (
            <ErrorBoundary>
              <Typography variant='h4'>Quantities</Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  paddingLeft: 1.5,
                }}
              >
                <SectionProvider path={path}>
                  {renderedQuantities.map((quantity) => (
                    <Box key={quantity.definition.name}>
                      <ErrorBoundary>
                        <Quantity
                          definition={quantity.definition as QuantityDefinition}
                          editable={quantity.editable}
                          technicalView={technicalView}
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
            <Typography variant='h4'>Subsections</Typography>
            <Box sx={{display: 'flex', flexDirection: 'column', gap: 0}}>
              <SectionProvider path={path}>
                {visibleSubSections.map((subSection) => (
                  <ErrorBoundary key={subSection.definition.name}>
                    <SubSection
                      definition={subSection.definition as SubSectionDefinition}
                      editable={subSection.editable}
                      disableUnavailable={disableUnavailable}
                      technicalView={technicalView}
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
