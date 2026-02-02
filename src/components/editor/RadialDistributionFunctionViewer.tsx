import {isArray} from 'lodash-es'
import {useMemo} from 'react'

import RadialDistributionFunction from '../../legacy/components/visualization/RadialDistributionFunction'
import {Archive} from '../../models/archive'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

export type RadialDistributionFunction = AbstractItem & {
  type: 'radial_distribution_function'
}

export default function RadialDistributionFunctionViewer() {
  const {value: archive, loading} = useArchiveProperty<Archive>('')

  const rdfData = useMemo(() => {
    const data =
      archive?.results?.properties?.structural?.radial_distribution_function ||
      []
    return data
      .filter((d) => isArray(d.bins) && isArray(d.value))
      .map((d) => ({
        type: d.type,
        label: d.label,
        bins: d.bins,
        value: d.value,
        frame_start: d.frame_start ? d.frame_start : 0,
        frame_end: d.frame_end ? d.frame_end : 0,
      }))
  }, [archive])

  if (loading || !rdfData) return null

  return <RadialDistributionFunction data={rdfData} />
}
