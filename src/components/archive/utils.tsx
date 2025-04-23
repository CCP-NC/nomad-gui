import {isArray, isEmpty, isNil, isPlainObject} from 'lodash'

/**
 * Determines whether an archive property should be displayed.
 *
 * This function evaluates the provided parameters to decide if an archive property
 * should be shown in the UI. Specifically, if the property is not editable (editable is false or undefined)
 * and the disableUnavailable flag is true, the function checks whether the provided value is empty.
 * A value is considered empty if it is null or undefined, or if it is an array or plain object with no elements.
 *
 * @param editable - A boolean flag indicating whether the property is editable. If undefined, the property is considered non-editable.
 * @param disableUnavailable - A boolean flag that, when true, disables the property if the value is empty.
 * @param value - The value associated with the property. This could be any type, and it is checked for emptiness if necessary.
 * @returns A boolean indicating whether the archive property should be displayed. It returns false if the property is non-editable,
 *          disableUnavailable is true, and the value is empty; otherwise, it returns true.
 */
export function showArchiveProperty(
  editable: boolean | undefined,
  disableUnavailable: boolean | undefined,
  value: unknown,
) {
  return (
    editable ||
    !disableUnavailable ||
    !(
      isNil(value) ||
      ((isArray(value) || isPlainObject(value)) && isEmpty(value))
    )
  )
}
