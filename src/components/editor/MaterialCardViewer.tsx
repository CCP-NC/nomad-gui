import {Skeleton} from '@mui/material'
import {useMemo} from 'react'

import MaterialCard from '../../legacy/components/entry/properties/MaterialCard'
import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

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
    <MaterialCard
      /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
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
