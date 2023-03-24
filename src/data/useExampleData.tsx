import {JSONObject} from './utils'

function createEntry(id: string) {
  return {
    entry_id: id,
    entry_name: `Entry for ${id}`,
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

export default function useExampleData(): JSONObject {
  return data
}
