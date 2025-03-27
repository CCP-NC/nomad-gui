import {Skeleton} from '@mui/material'
import {lazy, useMemo} from 'react'

import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

const UntypedElectronicPropertiesCard = lazy(
  () =>
    import('../../legacy/components/entry/properties/ElectronicPropertiesCard'),
)

type ElectronicPropertiesCardProps = {
  index: object
  archive?: object
  properties?: object
  resolveRef?: (ref: string) => unknown
}

function ElectronicPropertiesCard(props: ElectronicPropertiesCardProps) {
  return <UntypedElectronicPropertiesCard {...props} />
}

export type SimulationElectronicPropertiesCard = AbstractItem & {
  type: 'simulationElectronicPropertiesCard'
}

export default function SimulationElectronicPropertiesCardViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty('')

  const index = useMemo(() => {
    return {
      ...(archive as MSectionResponse),
      ...((archive as MSectionResponse)?.metadata || {}),
    }
  }, [archive])

  const electronic = useMemo(() => {
    return (
      index as {
        results: {properties: {electronic: object}}
      } & object
    )?.results?.properties?.electronic
  }, [index])

  const properties = useMemo(() => {
    if (!electronic) {
      return new Set()
    }
    return new Set(Object.keys(electronic).filter((item) => item !== 'm_def'))
  }, [electronic])

  if (loading) {
    return ''
  }

  const renderElement = (
    <ElectronicPropertiesCard
      index={index}
      archive={archive as object}
      properties={properties}
      resolveRef={resolveRef}
    />
  )

  if (loading) {
    return <Skeleton width={'100%'}>{renderElement}</Skeleton>
  }

  return renderElement
}
