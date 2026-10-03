import {MSectionResponse} from '../../models/graphResponseModels'
import {assert, splice} from '../../utils/utils'

/** The value of a subsection: a section, or the items of a repeating one. */
export type SubSectionValue = MSectionResponse | MSectionResponse[] | undefined

/** The `change` of the archive property of a subsection. */
export type SubSectionChange = (
  action: 'upsert' | 'remove',
  value: SubSectionValue,
  index?: number,
) => void

/**
 * Removes a subsection: the item at `index` of a repeating subsection, or a
 * non-repeating subsection. `value` is the current value of the subsection.
 */
export function removeSubSection(
  change: SubSectionChange,
  repeats: boolean | undefined,
  value: SubSectionValue,
  index?: number,
) {
  if (repeats) {
    assert(
      index !== undefined,
      'Update operation on repeating sub section without index',
    )
    change(
      'remove',
      splice((value || []) as MSectionResponse[], index, 1),
      index,
    )
  } else {
    change('remove', undefined)
  }
}

/**
 * Adds an empty section to a subsection: as the last item of a repeating
 * subsection, or as the non-repeating subsection itself. `value` is the current
 * value of the subsection. Returns the index of the new item of a repeating
 * subsection.
 */
export function addSubSection(
  change: SubSectionChange,
  repeats: boolean | undefined,
  value: SubSectionValue,
): number | undefined {
  const newSubSectionData = {} as MSectionResponse
  if (repeats) {
    assert(value === undefined || Array.isArray(value))
    const index = (value || []).length
    change(
      'upsert',
      [...((value || []) as MSectionResponse[]), newSubSectionData],
      index,
    )
    return index
  }
  change('upsert', newSubSectionData)
  return undefined
}
