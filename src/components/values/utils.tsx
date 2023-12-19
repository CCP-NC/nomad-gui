/**
 * Basic value types.
 */

export type SimpleValueType = string | number | boolean
export type Tensor = SimpleValueType | Tensor[]
export type ValueType = SimpleValueType | Tensor

/**
 * Determines the data type of the given metainfo.
 *
 * @param {string} quantity The metainfo name (full path). Must exist in
 * window.nomadArtifacts.searchQuantities.
 *
 * @return {string} The data type of the metainfo. Can be one of the following:
 *   - int
 *   - float
 *   - enum
 *   - boolean
 *   - timestamp
 *   - string
 *   - unknown
 */
export enum DType {
  Int,
  Float,
  Timestamp,
  String,
  Enum,
  Boolean,
  Unknown,
}

/**
 * Converts a number into an approximated format with SI suffixes. The number is
 * guaranteed to be no longer than five characters, including the possible SI
 * suffix.
 *
 * @param {number} number Numeral to approximate
 *
 * @return {string} The number in approximated format.
 */
export function approxInteger(number: number) {
  // Determine the number of digits and the tier of the number
  const temp = Math.log10(Math.abs(number))
  const tier = (temp / 3) | 0

  // What tier? (determines SI symbol)
  const SISymbol = ['', 'k', 'M', 'G', 'T', 'P', 'E']

  // If zero, we don't need a suffix
  if (tier === 0) return number.toFixed(0)

  // Get suffix and determine scale
  const suffix = SISymbol[tier]
  const scale = Math.pow(10, tier * 3)

  // Scale the number and count the number of decimals
  const scaled = number / scale
  let nUsed, nDecimals
  const split = scaled.toString().split('.')
  if (split.length > 1) {
    nUsed = split[0].length
    nDecimals = split[1].length
  } else {
    nUsed = split[0].length
    nDecimals = 0
  }

  // Format number and add suffix
  return scaled.toFixed(Math.min(3 - nUsed, nDecimals)) + suffix
}

/**
 * Formats the given number.
 *
 * @param {number} value Numeral to format
 * @param {string} type Numeral data type.
 * @param {number} decimals Numeral of decimals to use. Note
 * @param {string} mode The formatting mode to use. One of:
 *  - 'scientific'
 *  - 'separators'
 *  - 'default'
 *
 * @return {string} The number as a string with new formatting
 */
export function formatNumber(
  value: number,
  type = DType.Float,
  mode = 'scientific',
  decimals = 3,
) {
  // Nill values
  if (value == null) {
    return value
  }
  // Zero
  if (value === 0) {
    return value.toString()
  }

  // Scientific format. parseFloat is used to get rid of trailig insignificant
  // zeros.
  if (mode === 'scientific') {
    const absValue = Math.abs(value)
    return absValue > 1e3 || absValue < 1e-2
      ? parseFloat(value.toExponential(decimals)).toExponential()
      : parseFloat(Number(value.toFixed(decimals)).toString()).toString()
  } else {
    // Integers in-non-scientific formats are always shown without decimals
    if (type === DType.Int) {
      decimals = 0
    }
    const formatted = Number(value.toFixed(decimals))
    // Format with separators
    if (mode === 'separators') {
      return formatted.toLocaleString()
      // Standard formatting
    } else if (mode === 'default') {
      return formatted.toString()
      // SI formatting
    } else if (mode === 'SI') {
      return approxInteger(formatted)
    } else {
      throw Error('Unknown formatting mode')
    }
  }
}

/**
 * Formats the given integer number.
 *
 * @param {number} value Integer to format
 *
 * @return {number} The number with new formatting
 */
export function formatInteger(value: number) {
  return formatNumber(value, DType.Int, 'separators', 0)
}
