import {faker} from '@faker-js/faker'
import fs from 'fs'
import lodash from 'lodash'
import path from 'path'
import {fileURLToPath} from 'url'

import {DirectoryResponse, FileResponse} from '../models/responseModels'
import {JSONObject, JSONValue} from '../utils/types'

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
          m_def:
            '/metainfo/nomad.plugin.simulation/section_definitions/MySection',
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
        entry.upload_id = id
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

function createUploadReal(id: string): JSONObject {
  const entryId1 = faker.git.commitSha({length: 29})
  const entry1: JSONValue = {
    entry_id: entryId1,
    upload_id: id,
    mainfile_path: '/simulation/cp2k/co2_probe_tip.out',
    metadata: {
      entry_name: 'CP2K calculation',
      entry_type: 'CP2K calculation',
    },
    complete_time: faker.date.anytime().toISOString(),
    entry_create_time: faker.date.anytime().toISOString(),
    process_status: 'SUCCESS',
    archive: {
      m_def: {
        m_def: '/metainfo/nomad.datamodel/section_definitions/EntryArchive',
      },
      material: {
        m_def: {
          m_def:
            '/metainfo/nomad.datamodel.material_properties/section_definitions/Material',
        },
        formula: 'CO2Cu255',
      },
      data: {
        m_def: {
          m_def:
            '/metainfo/nomad.plugin.simulation/section_definitions/MySection',
        },
        method: {
          m_def: {
            m_def:
              '/metainfo/nomad.plugin.simulation/section_definitions/Method',
          },
          program_name: 'CP2K',
        },
        system: {
          m_def: {
            m_def:
              '/metainfo/nomad.plugin.simulation/section_definitions/System',
          },
          formula_hill: 'CO2Cu255',
        },
        calculation: {
          m_def: {
            m_def:
              '/metainfo/nomad.plugin.simulation/section_definitions/Calculation',
          },
          energy_total: 1.13423e-23,
        },
      },
    },
  }
  const entryId2 = faker.git.commitSha({length: 29})
  const entry2: JSONValue = {
    entry_id: entryId2,
    upload_id: id,
    mainfile_path: '/experiment/afm/co2_cu110_100nm.spm',
    metadata: {
      entry_name: 'AFM scan',
      entry_type: 'AFM scan',
    },
    complete_time: faker.date.anytime().toISOString(),
    entry_create_time: faker.date.anytime().toISOString(),
    process_status: 'SUCCESS',
    archive: {
      m_def: {
        m_def: '/metainfo/nomad.datamodel/section_definitions/EntryArchive',
      },
      material: {
        m_def: {
          m_def:
            '/metainfo/nomad.datamodel.material_properties/section_definitions/Material',
        },
        formula: 'CO2Cu255',
      },
      data: {
        m_def: {
          m_def: '/metainfo/nomad.plugin.afm/section_definitions/AFM',
        },
        device: {
          m_def: {
            m_def: '/metainfo/nomad.plugin.afm/section_definitions/Device',
          },
          manufacturer: 'Manufacturer X',
          model: 'Model Y',
        },
        system: {
          m_def: {
            m_def:
              '/metainfo/nomad.plugin.simulation/section_definitions/System',
          },
          formula_hill: 'CO2Cu255',
        },
        experiment: {
          m_def: {
            m_def: '/metainfo/nomad.plugin.afm/section_definitions/Experiment',
          },
          scan_mode: 'non-contact',
        },
      },
    },
  }

  const uploadFiles: JSONValue = {
    m_is: 'Directory',
    simulation: {
      m_is: 'Directory',
      cp2k: {
        m_is: 'Directory',
        'co2_probe_tip.out': {
          m_is: 'File',
          size: 591952,
          entry: entry1,
        },
        'co2_probe_tip.in': {
          m_is: 'File',
          size: 4991,
        },
        'reftraj.xyz': {
          m_is: 'File',
          size: 474015,
        },
        BASIS_SET: {
          m_is: 'File',
          size: 126074,
        },
        POTENTIAL: {
          m_is: 'File',
          size: 128376,
        },
      },
    },
    experiment: {
      m_is: 'Directory',
      afm: {
        m_is: 'Directory',
        'co2_cu110_100nm.spm': {
          m_is: 'File',
          size: 2492184,
          entry: entry2,
        },
        'co2_cu110_100nm.tif': {
          m_is: 'File',
          size: 993416,
        },
      },
    },
    'README.md': {
      m_is: 'File',
      size: 256317,
    },
  }

  return {
    upload_id: id,
    upload_name: 'Atomic Force Microscopy Experiment and Simulation on Cu110',
    published: false,
    process_status: 'SUCCESS',
    upload_create_time: faker.date.anytime().toISOString(),
    entries: {
      [entryId1]: entry1,
      [entryId2]: entry2,
    },
    files: uploadFiles,
  }
}

function createQuantity(name: string, type: string, props: object = {}) {
  let typeKind
  switch (type) {
    case 'str': {
      typeKind = 'python'
      break
    }
    case 'float': {
      typeKind = 'python'
      break
    }
    default: {
      typeKind = 'reference'
    }
  }
  return {
    m_def: {
      m_def: '/metainfo/nomad.metainfo/section_definitions/Quantity',
    },
    name,
    type: {type_kind: typeKind, type_data: type},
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
    ...(() => {
      const id = faker.git.commitSha({length: 29})
      return {[id]: createUploadReal(id)}
    })(),
    ...Array.from(Array(9).keys()).reduce((current) => {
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
    'nomad.plugin.afm': {
      section_definitions: {
        AFM: createSection(
          'AFM',
          ['/metainfo/nomad.datamodel/section_definitions/EntryData'],
          {},
          {
            device: '/metainfo/nomad.plugin.afm/section_definitions/Device',
            system:
              '/metainfo/nomad.plugin.simulation/section_definitions/System',
            experiment:
              '/metainfo/nomad.plugin.afm/section_definitions/Experiment',
          },
        ),
        Device: createSection(
          'Device',
          ['/metainfo/nomad.datamodel/section_definitions/MSection'],
          {
            manufacturer: 'str',
            model: 'str',
          },
        ),
        System: createSection(
          'System',
          ['/metainfo/nomad.plugin.simulation/section_definitions/System'],
          {formula_hill: 'str'},
        ),
        Experiment: createSection(
          'Experiment',
          ['/metainfo/nomad.datamodel/section_definitions/MSection'],
          {scan_mode: 'float'},
        ),
      },
    },
    'nomad.plugin.simulation': {
      section_definitions: {
        MySection: createSection(
          'MySection',
          ['/metainfo/nomad.datamodel/section_definitions/EntryData'],
          {my_quantity: 'str'},
          {
            method:
              '/metainfo/nomad.plugin.simulation/section_definitions/Method',
            system:
              '/metainfo/nomad.plugin.simulation/section_definitions/System',
            calculation:
              '/metainfo/nomad.plugin.simulation/section_definitions/Calculation',
          },
        ),
        Method: createSection(
          'Method',
          ['/metainfo/nomad.datamodel/section_definitions/MSection'],
          {program_name: 'str'},
        ),
        System: createSection(
          'System',
          ['/metainfo/nomad.datamodel/section_definitions/MSection'],
          {formula_hill: 'str'},
        ),
        Calculation: createSection(
          'Calculation',
          ['/metainfo/nomad.datamodel/section_definitions/MSection'],
          {energy_total: 'float'},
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
