import {useMemo} from 'react'

import useUnitContext from '../../components/units/useUnitContext'
import EnergyVolumeCurve from '../../legacy/components/visualization/EnergyVolumeCurve'
import {Archive} from '../../models/archive'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

export type EnergyVolumeCurve = {
  volumes: string
  energies_raw?: string
  energies_fit?: string
  type?: string
}

export type MechanicalProperties = {
  energy_volume_curve?: EnergyVolumeCurve[]
  bulk_modulus?: object[]
  shear_modulus?: object[]
}

export type EvMechanicalProperties = AbstractItem & {
  type: 'energy_volume_curve'
}

export default function EnergyVolumeCurveViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty<Archive>('')
  const {units} = useUnitContext()

  const properties = archive?.results?.properties as {
    mechanical?: MechanicalProperties
  }
  const mechanical = properties?.mechanical
  const hasEVCurves = !!mechanical?.energy_volume_curve?.length

  const evCurves = useMemo(() => {
    if (!hasEVCurves || !archive) return false
    try {
      return {
        data: mechanical!.energy_volume_curve!.map((ev) => ({
          volumes: resolveRef(`/${ev.volumes}`),
          energies: resolveRef(
            ev.energies_raw != null || ev.energies_raw != undefined
              ? `/${ev.energies_raw}`
              : `/${ev.energies_fit}`,
          ),
          name: ev.type,
        })),
      }
    } catch {
      return false
    }
  }, [archive, hasEVCurves, mechanical, resolveRef])

  if (loading || !hasEVCurves) return null

  return <EnergyVolumeCurve data={evCurves} units={units} />
}
