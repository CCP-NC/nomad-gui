import {faker} from '@faker-js/faker'
import fs from 'fs'
import path from 'path'
import {fileURLToPath} from 'url'

import {JSONObject} from '../utils/types'

function createEntry(id: string): JSONObject {
  return {
    entry_id: id,
    mainfile_path: `mainfile-for-${id}`,
    archive: {
      m_is: 'MSection',
      subSection: {
        m_is: 'MSection',
        quantity: {
          m_is: 'MValue',
          value: 'value',
        },
      },
      material: {
        m_is: 'MSection',
        name: {
          m_is: 'MValue',
          value: 'Material data ...',
        },
      },
    },
  }
}

function createEntities(
  count: number,
  factory: (index: number) => [string, JSONObject],
): JSONObject {
  return Array.from(Array(count).keys()).reduce((current, index) => {
    const [key, value] = factory(index)
    return {
      ...current,
      [key]: value,
    }
  }, {})
}

function createDirectory(
  depth: number = 0,
  prototype?: JSONObject,
  directories?: number,
  files?: number,
): JSONObject {
  directories =
    directories === undefined ? faker.number.int({min: 1, max: 5}) : directories
  files = files === undefined ? faker.number.int({min: 1, max: 10}) : files
  return {
    m_is: 'Directory',
    ...(directories && depth > 0
      ? createEntities(directories, () => {
          return [
            faker.system.fileName({extensionCount: 0}),
            createDirectory(depth - 1, prototype),
          ]
        })
      : {}),
    ...(files
      ? createEntities(files, () => {
          return [
            faker.system.fileName(),
            {m_is: 'File', size: faker.number.int({min: 24, max: 1024 * 1024})},
          ]
        })
      : {}),
    ...(prototype || {}),
  }
}

function createUpload(id: string, entries: number): JSONObject {
  return {
    upload_id: id,
    upload_name: `Upload for ${id}`,
    published: faker.datatype.boolean(),
    process_status: faker.helpers.arrayElement([
      'PROCESS',
      'READY',
      'FAILED',
      'SUCCESS',
    ]),
    upload_create_time: '2020-05-13T07:46:51.000Z',
    entries: createEntities(entries, (index) => {
      const entryId = `e${index}`
      return [entryId, createEntry(entryId)]
    }),
    files: createDirectory(3, {}, 3, 10),
  }
}

faker.seed(0)

const data = {
  uploads: Array.from(Array(10).keys()).reduce((current, index) => {
    const id = `p${index}`
    return {
      ...current,
      [id]: createUpload(id, 10),
    }
  }, {}),
}

fs.writeFileSync(
  path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'syntheticApi.data.json',
  ),
  JSON.stringify(data, null, 2),
)
