import {TreeData} from './TreeNavigation'

export function sortObjectKeys<T>(obj: TreeData<T>): TreeData<T> {
  if (typeof obj !== 'object' || obj === null) {
    return obj
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sortObjectKeys(item)) as unknown as TreeData<T>
  }

  const sortedKeys = Object.keys(obj).sort()
  const sortedObject: TreeData<T> = {}

  sortedKeys.forEach((key) => {
    sortedObject[key] = sortObjectKeys(obj[key] as TreeData<T>)
  })

  return sortedObject
}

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
