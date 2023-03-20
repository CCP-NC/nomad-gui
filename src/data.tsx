function createEntry(id: string) {
  return {
    entry_id: id,
    entry_name: `Upload for ${id}`,
  }
}

function createUpload(id: string, entries: number) {
  return {
    upload_id: id,
    upload_name: `Upload for ${id}`,
    entries: Array.from(Array(entries).keys()).reduce((current, index) => {
      const id = `e${index}`
      return {
        ...current,
        [id]: createEntry(id),
      }
    }, {}),
  }
}

const data = {
  uploads: Array.from(Array(10).keys()).reduce((current, index) => {
    const id = `p${index}`
    return {
      ...current,
      [id]: createUpload(id, 10),
    }
  }, {}),
}

export function useData(): object {
  return data
}

export type JSONValue =
  | string
  | number
  | boolean
  | JSONObject
  | Array<JSONValue>
export type JSONObject = {[key: string]: JSONValue}

/**
 * Merges source into target, returns the modified source object. Creates new objects,
 * if an object needs to change.
 */
export function merge(target: JSONValue, source: JSONValue): JSONValue {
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
      targetArray[index] = merge(targetArray[index], source[index])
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
      targetObject[key] = merge(targetObject[key], source[key])
    })
    return target
  } else {
    return source
  }
}

export async function simulateApi(request: object): Promise<object> {
  return new Promise<object>((resolve) => {
    resolve({})
  })
}
