import {Skeleton} from '@mui/material'
import {lazy, useMemo} from 'react'

import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

const UntypedGeometryOptimizationCard = lazy(
  () =>
    import('../../legacy/components/entry/properties/GeometryOptimizationCard'),
)

type GeometryOptimizationCardProps = {
  index: object
  archive?: object
  properties?: object
  resolveRef?: (ref: string) => unknown
}

function GeometryOptimizationCard(props: GeometryOptimizationCardProps) {
  return <UntypedGeometryOptimizationCard {...props} />
}

export type SimulationGeometryOptimizationCard = AbstractItem & {
  type: 'simulationGeometryOptimizationCard'
}

export default function SimulationGeometryOptimizationCardViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty('')

  const index = useMemo(() => {
    return {
      ...(archive as MSectionResponse),
      ...((archive as MSectionResponse)?.metadata || {}),
    }
  }, [archive])

  const renderElement = (
    <GeometryOptimizationCard
      index={index}
      archive={archive as object}
      properties={new Set(['geometry_optimization'])}
      resolveRef={resolveRef}
    />
  )

  if (loading) {
    return <Skeleton width={'100%'}>{renderElement}</Skeleton>
  }

  return renderElement
}
