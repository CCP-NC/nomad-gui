import {Quantity} from '../../legacy/components/units/Quantity'
import DOS, {
  getDosRange,
  resolveDosNew,
  resolveDosOld,
  resolvePhononDos,
} from '../../legacy/components/visualization/DOS'
import {Archive} from '../../models/archive'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem, LayoutItem} from '../layout/Layout'
import useUnitContext from '../units/useUnitContext'

export type DOS = AbstractItem & {
  type: 'dos_electronic' | 'dos_vibrational'
}

export default function DOSViewer({layout}: {layout: LayoutItem}) {
  const {value: archive, resolveRef, loading} = useArchiveProperty<Archive>('')
  const {units} = useUnitContext()

  if (loading) return null

  const dos = layout as DOS
  const {type} = dos
  const dosType = type.replace('dos_', '')

  // Resolve the new DOS schema data. For older entries, resolve the old DOS schema data
  let data: boolean | unknown = false
  let range: number[] = [-5, 10]
  let unit: string = 'electron_volt'

  if (archive) {
    const pattern =
      '\\.\\./(?:entries|upload/archive|uploads.+?archive)/(.+?)(?:/archive#|#)(.+)'
    if (dosType === 'electronic') {
      const hasDosNew =
        archive.results?.properties?.electronic?.dos_electronic_new
      const hasDosOld = archive.results?.properties?.electronic?.dos_electronic
      if (hasDosNew) data = resolveDosNew(archive, pattern, resolveRef)
      if (!hasDosNew && hasDosOld) {
        data = resolveDosOld(archive, pattern, resolveRef)
      }
    } else {
      data = resolvePhononDos(
        archive,
        resolveRef,
        '#/results/properties/vibrational/dos_phonon',
      )
      range = getDosRange(data)
      unit = 'joule'
    }
  }

  const dosLayout = {
    yaxis: {
      autorange: false,
      range: new Quantity(range, unit).toSystem(units).value(),
    },
  }

  return <DOS data={data} layout={dosLayout} type={dosType} />
}
