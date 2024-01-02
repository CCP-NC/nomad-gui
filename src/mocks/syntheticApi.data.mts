import {faker} from '@faker-js/faker'
import fs from 'fs'
import lodash from 'lodash'
import path from 'path'
import {fileURLToPath} from 'url'

import {DirectoryResponse, FileResponse} from '../models/responseModels'
import {JSONObject} from '../utils/types'

function createEntry(mainfile_path: string): JSONObject {
  return {
    entry_id: faker.git.commitSha({length: 29}),
    mainfile_path: mainfile_path,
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
      m_def: {
        m_def: '/metainfo/nomad.datamodel/section_definitions/EntryArchive',
      },
      material: {
        m_def: {
          m_def:
            '/metainfo/nomad.datamodel.material_properties/section_definitions/Material',
        },
        formula: 'GaAs',
      },
      data: {
        m_def: {
          m_def: '/metainfo/my.plugin/section_definitions/MySection',
        },
        my_quantity: 'value',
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
      ? createEntities(files, (index) => {
          return [
            index <= 1
              ? faker.system.commonFileName(['json', 'pdf'][index])
              : faker.system.fileName(),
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
  const uploadFiles = createDirectory(3, {}, 3, 10)
  const uploadEntries: {[key: string]: JSONObject} = {}
  function walkFiles(
    fileOrDirectory: DirectoryResponse | FileResponse,
    path: string = '',
  ) {
    if (fileOrDirectory.m_is !== 'Directory') {
      return
    }
    const directory = fileOrDirectory as DirectoryResponse

    Object.entries(directory).forEach(([name, fileOrDirectory], index) => {
      if (
        (fileOrDirectory as FileResponse | DirectoryResponse).m_is === 'File' &&
        path.split('/').length <= 2 &&
        index !== 4 &&
        index !== 5 &&
        index !== 7
      ) {
        const file = fileOrDirectory as FileResponse
        const entry = createEntry(`${path}/${name}`)
        file.entry = entry
        uploadEntries[entry.entry_id as string] = entry
      }
      walkFiles(
        fileOrDirectory as FileResponse | DirectoryResponse,
        `${path}/${name}`,
      )
    })
  }
  walkFiles(uploadFiles)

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
    entries: uploadEntries,
    files: uploadFiles,
    ...overwrites,
  }
}

function createQuantity(name: string, type: string, props: object = {}) {
  return {
    m_def: {
      m_def: '/metainfo/nomad.metainfo/section_definitions/Quantity',
    },
    name,
    type: {
      type_kind: type === 'str' ? 'python' : 'reference',
      type_data: type,
    },
    ...props,
  }
}

function createSubSection(name: string, type: string, props: object = {}) {
  return {
    m_def: {
      m_def: '/metainfo/nomad.metainfo/section_definitions/SubSection',
    },
    name,
    sub_section: type,
    ...props,
  }
}

function createSection(
  name: string,
  baseSections: string[] = [],
  quantities: {[name: string]: string} = {},
  subSections: {[name: string]: string} = {},
) {
  const section = {
    m_def: {
      m_def: '/metainfo/nomad.metainfo/section_definitions/Section',
    },
    name,
    quantities: Object.entries(quantities).map(([name, type]) =>
      createQuantity(name, type),
    ),
    sub_sections: Object.entries(subSections).map(([name, type]) =>
      createSubSection(name, type),
    ),
    base_sections: baseSections,
    all_base_sections: baseSections,
    all_quantities: {},
    all_sub_sections: {},
    all_properties: {},
  }
  section.all_quantities = Object.fromEntries(
    Object.entries(quantities).map(([name, type]) => [
      name,
      createQuantity(name, type),
    ]),
  )
  section.all_sub_sections = Object.fromEntries(
    Object.entries(subSections).map(([name, type]) => [
      name,
      createSubSection(name, type),
    ]),
  )
  section.all_properties = lodash.merge(
    {},
    section.all_quantities,
    section.all_sub_sections,
  )
  return section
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
  metainfo: {
    'nomad.datamodel': {
      section_definitions: {
        EntryArchive: createSection(
          'EntryArchive',
          [],
          {entry_name: 'str', entry_id: 'str'},
          {
            data: '/metainfo/nomad.datamodel/section_definitions/EntryData',
            material:
              '/metainfo/nomad.datamodel.material_properties/section_definitions/Material',
          },
        ),
        EntryData: createSection('EntryData'),
      },
    },
    'nomad.datamodel.material_properties': {
      section_definitions: {
        Material: createSection('Material', [], {formula: 'str'}),
      },
    },
    'my.plugin': {
      section_definitions: {
        MySection: createSection(
          'MySection',
          ['/metainfo/nomad.datamodel/section_definitions/EntryData'],
          {my_quantity: 'str'},
        ),
      },
    },
  },
}

fs.writeFileSync(
  path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'syntheticApi.data.json',
  ),
  JSON.stringify(data, null, 2),
)
