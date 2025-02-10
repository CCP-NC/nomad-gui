import {Card, CardContent, CardHeader} from '@mui/material'
import {useCallback} from 'react'

import {MSectionResponse} from '../../models/graphResponseModels'
import {
  Quantity as QuantityDefinition,
  Section as SectionDefinition,
} from '../../utils/metainfo'
import {JSONValue} from '../../utils/types'
import {assert} from '../../utils/utils'
import ErrorBoundary from '../ErrorBoundary'
import {getPropertyLabel} from '../editor/PropertyEditor'
import DynamicValue from '../values/utils/DynamicValue'
import {createDynamicComponentSpec} from '../values/utils/dynamicComponents'
import SectionProvider from './SectionProvider'
import {useArchiveProperty} from './useArchive'
import useSubSectionPath from './useSubSectionPath'

type QantityProps = {
  definition: QuantityDefinition
  editable?: boolean
}

function Quantity({definition, editable = false}: QantityProps) {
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
      fullWidth
      editable={editable}
      value={value}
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

  assert(value !== undefined, 'The section should have been loaded by now.')
  assert(
    definition !== undefined,
    'The section definition should have been loaded by now.',
  )

  return (
    <Card>
      <CardHeader title='Quantities' />
      <CardContent sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
        <SectionProvider path={path}>
          {Object.values(definition.all_quantities).map((quantity) => (
            <ErrorBoundary key={quantity.name}>
              <Quantity definition={quantity} editable={editable} />
            </ErrorBoundary>
          ))}
        </SectionProvider>
      </CardContent>
    </Card>
  )
}
