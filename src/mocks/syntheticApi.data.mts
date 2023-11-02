import {faker} from '@faker-js/faker'
import {JSONObject} from '../utils/utils'
import fs from 'fs'
import path from 'path'
import {fileURLToPath} from 'url'

console.log(faker.string.uuid())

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
  seed: number = 0,
  depth: number = 0,
  prototype?: JSONObject,
  directories?: number,
  files?: number,
): JSONObject {
  faker.seed(seed)
  directories =
    directories === undefined ? faker.number.int({min: 1, max: 5}) : directories
  files = files === undefined ? faker.number.int({min: 1, max: 10}) : files
  faker.seed(seed)
  return {
    m_is: 'Directory',
    ...(directories && depth > 0
      ? createEntities(directories, (index) => {
          return [
            faker.system.fileName({extensionCount: 0}),
            createDirectory(faker.number.int(), depth - 1, prototype),
          ]
        })
      : {}),
    ...(files
      ? createEntities(files, (index) => {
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
    process_status: ['PROCESS', 'READY', 'FAILED', 'SUCCESS'][
      Math.floor(Math.random() * 4)
    ],
    upload_create_time: '2020-05-13T07:46:51.000Z',
    entries: createEntities(entries, (index) => {
      const entryId = `e${index}`
      return [entryId, createEntry(entryId)]
    }),
    files: createDirectory(0, 3, {}, 3, 10),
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

fs.writeFileSync(
  path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'syntheticApi.data.json',
  ),
  JSON.stringify(data, null, 2),
)
