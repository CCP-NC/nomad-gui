export type JSONValue =
  | string
  | number
  | boolean
  | JSONObject
  | Array<JSONValue>
export type JSONObject = {[key: string]: JSONValue}
export type Filter = JSONObject
export type Data = JSONObject

/**
 * Merges source into target, returns the modified source object. Creates new objects,
 * if an object needs to change.
 */
export function mergeFilter(target: Filter, source: Filter): Filter {
  return mergeFilterValues(target, source) as Filter
}

function mergeFilterValues(target: JSONValue, source: JSONValue): JSONValue {
  // TODO create clones if inner values are different
  // TODO merge arrays that have objects with ids
  if (Array.isArray(source)) {
    if (!target) {
      target = [] as JSONValue[]
    }
    if (!Array.isArray(target)) {
      throw Error('Target is incompatible with source.')
    }
    if (source.length !== target.length) {
      throw Error('Target is incompatible with source.')
    }
    const targetArray = target as JSONValue[]
    source.forEach((item, index) => {
      targetArray[index] = mergeFilterValues(targetArray[index], source[index])
    })
    return target
  } else if (typeof source === 'object') {
    if (!target) {
      target = {}
    }
    if (!(typeof target === 'object' && !Array.isArray(target))) {
      throw Error('Target is incompatible with source.')
    }
    const targetObject = target as JSONObject
    Object.keys(source).forEach((key) => {
      targetObject[key] = mergeFilterValues(targetObject[key], source[key])
    })
    return target
  } else {
    return source
  }
}

function updateFilteredValue(
  source: JSONValue,
  target: JSONValue,
  filter: JSONValue,
): JSONValue | null {
  // TODO create clones if inner values are different
  // TODO deal with array filters
  if (typeof filter === 'object' && !Array.isArray(filter)) {
    if (!source) {
      return null
    }
    if (!(typeof source === 'object' && !Array.isArray(source))) {
      throw Error('Source is incompatible with filter')
    }
    target = target || {}
    if (!(typeof target === 'object' && !Array.isArray(target))) {
      throw Error('Target is incompatible with filter')
    }

    const sourceObject = source as JSONObject
    const targetObject = target as JSONObject
    Object.keys(filter).forEach((key) => {
      if (key === '*') {
        const nextFilter = filter['*']
        if (nextFilter === '*') {
          Object.keys(sourceObject).forEach((key) => {
            targetObject[key] = sourceObject[key]
          })
          return
        }

        if (!(typeof nextFilter === 'object' && !Array.isArray(nextFilter))) {
          throw Error('Filter can only be "*" or objects.')
        }
        Object.keys(sourceObject).forEach((key) => {
          const updatedValue = updateFilteredValue(
            sourceObject[key],
            targetObject[key],
            nextFilter,
          )
          if (updatedValue) {
            targetObject[key] = updatedValue
          }
        })
      } else {
        const updatedValue = updateFilteredValue(
          sourceObject[key],
          targetObject[key],
          filter[key],
        )
        if (updatedValue) {
          targetObject[key] = updatedValue
        }
      }
    })

    return target
  }

  return source
}

/**
 * Updates target with source based on the given filter. Returns the updated
 * target.
 */
export function updateFiltered(
  source: Data,
  target: Data,
  filter: Filter,
): Data {
  return updateFilteredValue(source, target, filter) as Data
}
