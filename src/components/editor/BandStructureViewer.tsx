import {useMemo} from 'react'

import useUnitContext from '../../components/units/useUnitContext'
import {Quantity} from '../../legacy/components/units/Quantity'
import BandStructure from '../../legacy/components/visualization/BandStructure'
import {resolveInternalRef} from '../../legacy/utils'
import {Archive, BandGap} from '../../models/archive'
import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

export type BandStructureElectronicData = {
  label?: string
  name?: string
  energy_highest_occupied?: number
  band_gap?: BandGap[]
  segment?: (MSectionResponse | undefined)[]
}

export type BandStructure = AbstractItem & {
  type: 'band_structure'
}

export default function BandStructureViewer() {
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

  // Find out which properties are present
  let bsReferences =
    archive?.results?.properties?.electronic?.band_structure_electronic || []
  const pattern =
    '\\.\\./(?:entries|upload/archive|uploads.+?archive)/(.+?)(?:/archive#|#)(.+)'
  if (!Array.isArray(bsReferences)) bsReferences = [bsReferences]

  // Resolve band structure data
  let data: boolean | unknown[] = false
  if (archive) {
    data = []
    try {
      for (const reference of bsReferences) {
        const d: BandStructureElectronicData = {}
        const match = reference.reciprocal_cell?.match(pattern)
        const segmentPath = match
          ? reference.segment.map((ref: string) => ref.match(pattern)?.[2])
          : reference.segment
        const sourceArchive = match
          ? archive.m_ref_archives[match[1]] ||
            archive.m_ref_archives[reference.reciprocal_cell!.split('#')[0]]
          : archive
        if (resolveRef) {
          d.segment = segmentPath.map((segment) =>
            resolveRef(segment?.startsWith('#') ? segment : `/${segment}`),
          )
        } else {
          d.segment = sourceArchive
            ? resolveInternalRef(segmentPath, sourceArchive)
            : null
        }
        d.name = reference.label
        if (reference.band_gap) {
          d.energy_highest_occupied = Math.max(
            ...reference.band_gap.map((x) => x.energy_highest_occupied),
          )
          d.band_gap = reference.band_gap
        }
        if (d.segment) data.push(d)
      }
      // eslint-disable-next-line no-empty
    } catch {}
    if (data.length === 0) data = false
  }

  return (
    <BandStructure
      /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
      data={data}
      layout={layout}
    />
  )
}
