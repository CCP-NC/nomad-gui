import {faker} from '@faker-js/faker'
import fs from 'fs'
import path from 'path'
import {fileURLToPath} from 'url'

import {JSONObject} from '../utils/types'

function createEntry(id: string): JSONObject {
  return {
    entry_id: id,
    mainfile_path: faker.system.fileName(),
    metadata: {
      entry_name: faker.lorem.sentence({min: 3, max: 15}),
      entry_type: faker.helpers.arrayElement([
        'VASP calculation',
        'ELN',
        'Other',
      ]),
    },
    complete_time: faker.date.anytime().toISOString(),
    entry_create_time: faker.date.anytime().toISOString(),
    process_status: faker.helpers.arrayElement([
      'PROCESS',
      'READY',
      'FAILED',
      'SUCCESS',
    ]),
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

function createUpload(
  id: string,
  entries: number,
  overwrites: JSONObject = {},
): JSONObject {
  return {
    upload_id: id,
    upload_name: faker.lorem.sentence({min: 3, max: 15}),
    published: faker.datatype.boolean(),
    process_status: faker.helpers.arrayElement([
      'PROCESS',
      'READY',
      'FAILED',
      'SUCCESS',
    ]),
    upload_create_time: faker.date.anytime().toISOString(),
    entries: createEntities(entries, () => {
      const id = faker.git.commitSha({length: 29})
      return [id, createEntry(id)]
    }),
    files: createDirectory(3, {}, 3, 10),
    ...overwrites,
  }
}

faker.seed(0)

const data = {
  uploads: {
    ...Array.from(Array(10).keys()).reduce((current) => {
      const id = faker.git.commitSha({length: 29})
      return {
        ...current,
        [id]: createUpload(id, 10),
      }
    }, {}),
  },
}

fs.writeFileSync(
  path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'syntheticApi.data.json',
  ),
  JSON.stringify(data, null, 2),
)
