import {
  Box,
  Card,
  CardContent,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {isNil} from 'lodash'
import {useCallback, useMemo} from 'react'

import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Quantity as QuantityDefinition,
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
} from '../../utils/metainfo'
import {JSONValue} from '../../utils/types'
import {assert} from '../../utils/utils'
import {getPropertyLabel} from '../editor/PropertyEditor'
import SubSectionNavEditor from '../editor/SubSectionNavEditor'
import ErrorBoundary from '../misc/ErrorBoundary'
import {PageTitle} from '../page/Page'
import DynamicValue from '../values/utils/DynamicValue'
import {createDynamicComponentSpec} from '../values/utils/dynamicComponents'
import SectionProvider from './SectionProvider'
import {useArchiveProperty} from './useArchive'
import useSubSectionPath from './useSubSectionPath'
import {showArchiveProperty} from './utils'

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
  disableUnavailable = true,
  divider = null,
}: QuantityProps) {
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

  if (!showArchiveProperty(editable, disableUnavailable, value)) {
    return null
  }
  const {component} = createDynamicComponentSpec(definition)

  return (
    <>
      {divider}
      <DynamicValue
        component={component}
        label={getPropertyLabel(definition.name)}
        placeholder='no value'
        editable={editable}
        value={value}
        fullWidth={component.Matrix ? false : true}
        onChange={handleChange}
      />
    </>
  )
}

function PreviewSideBar() {
  const theme = useTheme()
  const large = useMediaQuery(theme.breakpoints.up('xl'))
  return <Box sx={{width: large ? '600px' : 0, minWidth: 0}} />
}

export type SectionProps = {
  editable?: boolean
  path: string
  disableUnavailable?: boolean
}

export default function Section({
  path,
  editable = false,
  disableUnavailable = true,
}: SectionProps) {
  const {value} = useArchiveProperty<MSectionResponse>(path)
  const definition = value?.m_def as SectionDefinition
  assert(
    value !== undefined,
    `The section for path "${path}" should have been loaded by now.`,
  )
  assert(
    definition !== undefined,
    `The section definition for path "${path}" should have been loaded by now.`,
  )

  const {all_sub_sections, all_quantities} = definition

  const subSections = useMemo(
    () => Object.values(all_sub_sections),
    [all_sub_sections],
  )
  const visibleSubSections = useMemo(() => {
    let visible = subSections
    if (!editable && disableUnavailable) {
      visible = subSections.filter((subSection) => {
        const sub = value[subSection.name]
        return (
          !isNil(sub) &&
          Object.keys(sub as object).some((key) => key !== 'm_def')
        )
      })
    }
    return visible.sort((a, b) => a.name.localeCompare(b.name))
  }, [subSections, editable, disableUnavailable, value])

  const quantities = useMemo(() => {
    const all = Object.values(all_quantities)
    return path === ''
      ? all.filter((quantity) => quantity.name !== 'processing_logs')
      : all
  }, [all_quantities, path])

  const visibleQuantities = useMemo(() => {
    let visible = quantities
    if (!editable && disableUnavailable) {
      visible = quantities.filter((quantity) => !isNil(value[quantity.name]))
    }
    return visible.sort((a, b) => a.name.localeCompare(b.name))
  }, [quantities, editable, disableUnavailable, value])

  if (visibleSubSections.length === 0 && visibleQuantities.length === 0) {
    return 'Empty section'
  }

  return (
    <Box sx={{display: 'flex', flexDirection: 'row', gap: 2, width: '100%'}}>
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
            {definition.name !== 'EntryArchive' &&
              visibleQuantities.length > 0 && (
                <ErrorBoundary>
                  <PageTitle variant='h3' sx={{mt: 0}}>
                    Quantities
                  </PageTitle>
                  <Box sx={{display: 'flex', flexDirection: 'column'}}>
                    <SectionProvider path={path}>
                      {visibleQuantities.map((quantity) => (
                        <Box key={quantity.name}>
                          <ErrorBoundary>
                            <Quantity
                              definition={quantity}
                              editable={editable}
                              disableUnavailable
                              divider={<Divider sx={{mt: 0.5, mb: 0.5}} />}
                            />
                          </ErrorBoundary>
                        </Box>
                      ))}
                    </SectionProvider>
                  </Box>
                </ErrorBoundary>
              )}
            {visibleSubSections.length !== 0 &&
              visibleQuantities.length !== 0 && (
                <Divider sx={{my: 1}}></Divider>
              )}
            {visibleSubSections.length > 0 && (
              <ErrorBoundary>
                <PageTitle variant='h3' sx={{mt: 0}}>
                  Subsections
                </PageTitle>
                <Box sx={{display: 'flex', flexDirection: 'column', gap: 1}}>
                  <SectionProvider path={path}>
                    {visibleSubSections.map((subSection) => (
                      <ErrorBoundary key={subSection.name}>
                        <SubSection
                          definition={subSection}
                          editable={editable}
                          disableUnavailable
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
      <PreviewSideBar />
    </Box>
  )
}
