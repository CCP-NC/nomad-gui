import {isArray} from 'lodash-es'
import {useMemo} from 'react'

import RadiusOfGyration from '../../legacy/components/visualization/RadiusOfGyration'
import {Archive} from '../../models/archive'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

export type RadiusOfGyration = AbstractItem & {
  type: 'radius_of_gyration'
}

export default function RadiusOfGyrationViewer() {
  const {value: archive, loading} = useArchiveProperty<Archive>('')

  const rogData = useMemo(() => {
    const data =
      archive?.results?.properties?.structural?.radius_of_gyration || []
    return data
      .filter((d) => isArray(d.time) && isArray(d.value))
      .map((d) => ({
        kind: d.kind,
        label: d.label,
        time: d.time,
        value: d.value,
      }))
  }, [archive])

  if (loading || !rogData) return null

  return <RadiusOfGyration data={rogData} />
}
