import {Skeleton} from '@mui/material'
import {lazy, useMemo} from 'react'

import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

const UntypedMaterialCardTopology = lazy(
  () => import('../../legacy/components/entry/properties/MaterialCardTopology'),
)

type MaterialCardTopologyProps = {
  index: object
  archive?: object
  resolveRef?: (ref: string) => unknown
}

function MaterialCardTopology(props: MaterialCardTopologyProps) {
  return <UntypedMaterialCardTopology {...props} />
}

export type MaterialCard = AbstractItem & {
  type: 'materialCard'
}

export default function MaterialCardViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty('')

  const index = useMemo(() => {
    return {
      ...(archive as MSectionResponse),
      ...((archive as MSectionResponse)?.metadata || {}),
    }
  }, [archive])

  if (loading) {
    return ''
  }

  const renderElement = (
    <MaterialCardTopology
      index={index}
      archive={archive as object}
      resolveRef={resolveRef}
    />
  )

  if (loading) {
    return <Skeleton width={'100%'}>{renderElement}</Skeleton>
  }

  return renderElement
}
