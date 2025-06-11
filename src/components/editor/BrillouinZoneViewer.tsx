import BrillouinZone from '../../legacy/components/visualization/BrillouinZone'
import {resolveInternalRef} from '../../legacy/utils'
import {Archive} from '../../models/archive'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'
import {BandStructureElectronicData} from './BandStructureViewer'

export type BrillouinZone = AbstractItem & {
  type: 'brillouin_zone'
}

export default function BrillouinZoneViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty<Archive>('')

  if (loading) return null

  // Find out which properties are present
  let bsReferences =
    archive?.results?.properties?.electronic?.band_structure_electronic || []
  const pattern =
    '\\.\\./(?:entries|upload/archive|uploads.+?archive)/(.+?)(?:/archive#|#)(.+)'
  if (!Array.isArray(bsReferences)) bsReferences = [bsReferences]

  // Resolve band structure data
  let data: boolean | unknown = false
  if (archive) {
    try {
      for (const reference of bsReferences) {
        const d: BandStructureElectronicData = {}
        const match = reference.reciprocal_cell?.match(pattern)
        const path = match ? match[2] : reference.reciprocal_cell
        const segmentPath = match
          ? reference.segment.map((ref) => ref.match(pattern)?.[2])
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
        let reciprocal_cell
        if (resolveRef) {
          reciprocal_cell = resolveRef(
            path?.startsWith('#') ? path : `/${path}`,
          )
        } else {
          reciprocal_cell = sourceArchive
            ? resolveInternalRef(path, sourceArchive)
            : null
        }
        if (reciprocal_cell) {
          data = {
            reciprocal_cell: reciprocal_cell,
            segment: d.segment,
          }
        }
      }
      // eslint-disable-next-line no-empty
    } catch {}
  }

  return (
    <BrillouinZone
      /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
      data={data}
    />
  )
}
