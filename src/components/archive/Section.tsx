import {Box, Card, CardContent, CardHeader} from '@mui/material'
import {useCallback, useMemo} from 'react'

import {MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Quantity as QuantityDefinition,
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
} from '../../utils/metainfo'
import {JSONObject, JSONValue} from '../../utils/types'
import {assert} from '../../utils/utils'
import ErrorBoundary from '../ErrorBoundary'
import {getPropertyLabel} from '../editor/PropertyEditor'
import SubSectionNavEditor from '../editor/SubSectionNavEditor'
import JsonViewer from '../fileviewer/JsonViewer'
import useRouteData from '../routing/useRouteData'
import DynamicValue from '../values/utils/DynamicValue'
import {createDynamicComponentSpec} from '../values/utils/dynamicComponents'
import SectionProvider from './SectionProvider'
import {useArchiveProperty} from './useArchive'
import useSubSectionPath from './useSubSectionPath'

type SubSectionProps = {
  definition: SubSectionDefinition
  editable?: boolean
}

function SubSection({definition, editable = false}: SubSectionProps) {
  return (
    <SubSectionNavEditor
      layout={{
        label: getPropertyLabel(definition.name),
        type: 'subSectionNav',
        property: definition.name,
        editable,
      }}
    />
  )
}

type QuantityProps = {
  definition: QuantityDefinition
  editable?: boolean
}

function Quantity({definition, editable = false}: QuantityProps) {
  const path = useSubSectionPath(definition.name)

  const {value, loading, change} = useArchiveProperty<
    JSONValue | undefined,
    QuantityDefinition
  >(path)

  assert(!loading, 'Loading should already be handled')

  const handleChange = useCallback(
    (newValue: JSONValue | undefined) => {
      change('upsert', newValue)
    },
    [change],
  )

  const component = createDynamicComponentSpec(definition)

  return (
    <DynamicValue
      component={component}
      label={getPropertyLabel(definition.name)}
      placeholder='no value'
      editable={editable}
      value={value}
      fullWidth={component.Matrix ? false : true}
      onChange={handleChange}
    />
  )
}

export type SectionProps = {
  editable?: boolean
  path: string
}

export default function Section({path, editable = false}: SectionProps) {
  const {value} = useArchiveProperty<MSectionResponse>(path)
  const definition = value?.m_def as SectionDefinition
  const data = useRouteData<MSectionRequest, MSectionResponse>()

  assert(
    value !== undefined,
    `The section for path "${path}" should have been loaded by now.`,
  )
  assert(
    definition !== undefined,
    `The section definition for path "${path}" should have been loaded by now.`,
  )

  const subSections = useMemo(() => {
    return Object.keys(definition.all_sub_sections)
      .map((key) => definition.all_sub_sections[key])
      .toSorted((a, b) => a.name.localeCompare(b.name))
  }, [definition])

  const quantities = useMemo(() => {
    return Object.keys(definition.all_quantities).map(
      (key) => definition.all_quantities[key],
    )
  }, [definition.all_quantities])

  const sortRawDataKeys = (a: string, b: string) => {
    if (a.startsWith('m_') === b.startsWith('m_')) {
      return a.localeCompare(b)
    }
    if (a.startsWith('m_')) {
      return -1
    }
    return 1
  }

  return (
    <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
      {subSections.length > 0 && (
        <ErrorBoundary>
          <Card>
            <CardHeader title='Sub Sections' />
            <CardContent
              sx={{display: 'flex', flexDirection: 'column', gap: 2}}
            >
              <SectionProvider path={path}>
                {subSections.map((subSection) => (
                  <ErrorBoundary key={subSection.name}>
                    <SubSection definition={subSection} editable={editable} />
                  </ErrorBoundary>
                ))}
              </SectionProvider>
            </CardContent>
          </Card>
        </ErrorBoundary>
      )}
      {definition.name !== 'EntryArchive' && quantities.length > 0 && (
        <ErrorBoundary>
          <Card>
            <CardHeader title='Quantities' />
            <CardContent
              sx={{display: 'flex', flexDirection: 'column', gap: 2}}
            >
              <SectionProvider path={path}>
                {quantities.map((quantity) => (
                  <ErrorBoundary key={quantity.name}>
                    <Quantity definition={quantity} editable={editable} />
                  </ErrorBoundary>
                ))}
              </SectionProvider>
            </CardContent>
          </Card>
        </ErrorBoundary>
      )}
      <Card>
        <CardHeader title='Raw data' />
        <CardContent>
          <JsonViewer
            value={data as JSONObject}
            defaultInspectDepth={1}
            objectSortKeys={sortRawDataKeys}
          />
        </CardContent>
      </Card>
    </Box>
  )
}
