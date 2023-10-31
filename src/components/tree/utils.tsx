import {TreeData} from './TreeNavigation'

/**
 * Recursively removing irrelevant keys from the response object for tree navigation data
 * @param {Object} obj response object containing unwanted keys
 * @param {Array} keysToRemove List of unwanted keys to be removed from the obj
 * @returns {Object} New object without the unwanted keys
 */
export const cleanData = (
  obj: TreeData<string | number>,
  keysToRemove: string[],
): TreeData<string | number> => {
  const result: TreeData<string | number> = {}

  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (keysToRemove.includes(key)) {
        continue
      }

      if (typeof obj[key] === 'object' && obj[key] !== null) {
        result[key] = cleanData(
          obj[key] as TreeData<string | number>,
          keysToRemove,
        )
      } else {
        result[key] = obj[key]
      }
    }
  }

  return result
}

/**
 * Removing paths which are already included and visited in longer/nested paths
 * @param {Array} arr Array of paths in the form of [`a`, `a1`, `a/b`, `a1/b1`, `a1/b1/c1`]
 * @returns {Array} The filtered paths in which the visited ones in deeper paths are already removed
 */
export function removeSubPaths(arr: string[]): string[] {
  return arr.filter(
    (currentItem, currentIndex) =>
      !arr.some(
        (nextItem, nextIndex) =>
          currentIndex !== nextIndex &&
          nextItem.match(new RegExp(`^${currentItem}($|\\/)`)),
      ),
  )
}

export function unwrapPath(path: string): string[] {
  if (!path) return []
  const segments = path.split('/')
  const result = []
  let currentSegment = ''

  if (segments.length === 1) return segments
  for (let i = 0; i < segments.length; i++) {
    currentSegment += (i > 0 ? '/' : '') + segments[i]
    result.push(currentSegment)
  }

  return result
}
