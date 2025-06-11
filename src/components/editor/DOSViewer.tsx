import {useMemo} from 'react'

import {Quantity} from '../../legacy/components/units/Quantity'
import DOS, {
  resolveDosNew,
  resolveDosOld,
} from '../../legacy/components/visualization/DOS'
import {Archive} from '../../models/archive'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'
import useUnitContext from '../units/useUnitContext'

export type DOS = AbstractItem & {
  type: 'dos'
}

export default function DOSViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty<Archive>('')
  const {units} = useUnitContext()
  const layout = useMemo(
    () => ({
      yaxis: {
        autorange: false,
        range: new Quantity([-5, 10], 'electron_volt').toSystem(units).value(),
      },
    }),
    [units],
  )

  if (loading) return null

  // Resolve the new DOS schema data. For older entries, resolve the old DOS schema data
  let data: boolean | unknown = false
  if (archive) {
    const pattern =
      '\\.\\./(?:entries|upload/archive|uploads.+?archive)/(.+?)(?:/archive#|#)(.+)'
    const hasDosNew =
      archive.results?.properties?.electronic?.dos_electronic_new
    const hasDosOld = archive.results?.properties?.electronic?.dos_electronic
    if (hasDosNew) data = resolveDosNew(archive, pattern, resolveRef)
    if (!hasDosNew && hasDosOld)
      data = resolveDosOld(archive, pattern, resolveRef)
  }

  return <DOS data={data} layout={layout} />
}
