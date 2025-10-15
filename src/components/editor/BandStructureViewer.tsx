import useUnitContext from '../../components/units/useUnitContext'
import {Quantity} from '../../legacy/components/units/Quantity'
import BandStructure from '../../legacy/components/visualization/BandStructure'
import {resolveInternalRef} from '../../legacy/utils'
import {Archive, BandGap} from '../../models/archive'
import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem, LayoutItem} from '../layout/Layout'

export type BandStructureElectronicData = {
  label?: string
  name?: string
  energy_highest_occupied?: number
  band_gap?: BandGap[]
  segment?: (MSectionResponse | undefined)[]
}

export type BandStructure = AbstractItem & {
  type: 'band_structure_electronic' | 'band_structure_vibrational'
}

export default function BandStructureViewer({layout}: {layout: LayoutItem}) {
  const {value: archive, resolveRef, loading} = useArchiveProperty<Archive>('')
  const {units} = useUnitContext()

  if (loading) return null

  const bs = layout as BandStructure

  const {type} = bs
  let unit = 'electron_volt'

  const bsType = type.replace('band_structure_', '')
  let range: number[] = bsType === 'electronic' ? [-5, 10] : [0, 0]

  const pattern =
    '\\.\\./(?:entries|upload/archive|uploads.+?archive)/(.+?)(?:/archive#|#)(.+)'

  // Resolve band structure data
  let data: boolean | unknown[] = false
  if (archive) {
    const bsReferences = []
    // Find out which properties are present
    if (bsType == 'vibrational') {
      const bsPhonon =
        archive?.results?.properties?.vibrational?.band_structure_phonon
      if (bsPhonon) bsReferences.push(bsPhonon)
      unit = 'joule'
    } else {
      const bsElectronic =
        archive?.results?.properties?.electronic?.band_structure_electronic
      if (bsElectronic) bsReferences.push(...bsElectronic)
    }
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
        if (d.segment) {
          data.push(d)
          if (bsType == 'vibrational') {
            d.segment.forEach((s) => {
              const e = s?.energies
              if (Array.isArray(e)) {
                const min = Math.min(range[0], ...e.flat(3))
                const max = Math.max(range[1], ...e.flat(3))
                range = [min, max]
              }
            })
          }
        }
      }
      // eslint-disable-next-line no-empty
    } catch {}
    if (data.length === 0) data = false
  }

  const bsLayout = {
    yaxis: {
      autorange: false,
      range: new Quantity(range, unit).toSystem(units).value(),
    },
  }

  return (
    <BandStructure
      /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
      data={data}
      layout={bsLayout}
      type={bsType}
    />
  )
}
