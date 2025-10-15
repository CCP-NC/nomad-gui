import HeatCapacity from '../../legacy/components/visualization/HeatCapacity'
import {Archive} from '../../models/archive'
import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'
import useUnitContext from '../units/useUnitContext'

export type HeatCapacity = AbstractItem & {
  type: 'heat_capacity'
}

type HeatCapacityData = {
  heat_capacities?: MSectionResponse | undefined
  temperatures?: MSectionResponse | undefined
  m_path?: string
}

export default function HeatCapacityViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty<Archive>('')
  const {units} = useUnitContext()

  if (loading) return null

  const source =
    archive?.results?.properties?.vibrational?.heat_capacity_constant_volume
  let data: HeatCapacityData | boolean = {}

  if (archive && source) {
    if (source.heat_capacities)
      data.heat_capacities = resolveRef(
        source.heat_capacities?.startsWith('#')
          ? source.heat_capacities
          : `/${source.heat_capacities}`,
      )
    if (source.temperatures)
      data.temperatures = resolveRef(
        source.temperatures.startsWith('#')
          ? source.temperatures
          : `/${source.temperatures}`,
      )
    // heatCapacity.m_path = `${achive?.metadata?.entry_id}/data/results/properties/vibrational/heat_capacity_constant_volume`
  }

  if (!data.heat_capacities || !data.temperatures) data = false

  return <HeatCapacity data={data} units={units} />
}
