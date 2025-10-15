import HelmholtzFreeEnergy from '../../legacy/components/visualization/HelmholtzFreeEnergy'
import {Archive} from '../../models/archive'
import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'
import useUnitContext from '../units/useUnitContext'

export type HelmholtzFreeEnergy = AbstractItem & {
  type: 'helmholtz_free_energy'
}

type HelmholtzFreeEnergyData = {
  energies?: MSectionResponse | undefined
  temperatures?: MSectionResponse | undefined
  m_path?: string
}

export default function HelmholtzFreeEnergyViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty<Archive>('')
  const {units} = useUnitContext()

  if (loading) return null

  const source =
    archive?.results?.properties?.vibrational?.energy_free_helmholtz
  let data: HelmholtzFreeEnergyData | boolean = {}

  if (archive && source) {
    if (source.energies)
      data.energies = resolveRef(
        source.energies.startsWith('#')
          ? source.energies
          : `/${source.energies}`,
      )
    if (source.temperatures)
      data.temperatures = resolveRef(
        source.temperatures.startsWith('#')
          ? source.temperatures
          : `/${source.temperatures}`,
      )
    // heatCapacity.m_path = `${achive?.metadata?.entry_id}/data/results/properties/vibrational/heat_capacity_constant_volume`
  }

  if (!data.energies || !data.temperatures) data = false

  return <HelmholtzFreeEnergy data={data} units={units} />
}
