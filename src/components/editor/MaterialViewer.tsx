import {useMemo} from 'react'

import MaterialOld from '../../legacy/components/entry/properties/Material'
import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

export type Material = AbstractItem & {
  type: 'material'
}

export default function MaterialViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty('')

  const index = useMemo(() => {
    return {
      ...(archive as MSectionResponse),
      ...((archive as MSectionResponse)?.metadata || {}),
    }
  }, [archive])

  if (loading) return null

  return (
    <MaterialOld
      /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
      index={index}
      archive={archive as object}
      resolveRef={resolveRef}
    />
  )
}
