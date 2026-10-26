import {vi} from 'vitest'

import {Api} from '../api/ApiContext'
import {
  addFetchedMetainfoToGlobalCache,
  clearCachedMetainfoScopes,
  createMetainfoForResponse,
  globalMetainfo,
} from './metainfo'
import {
  clearCachedSchemaPackages,
  ensureSchemaPackage,
  fetchSchemaPackageForEntry,
  getCachedSchemaPackages,
  getSchemaPackageOwner,
  getUploadedCreateDefinition,
  invalidateSchemaPackageForEntry,
  invalidateSchemaRuntimeForUpload,
  isCustomSchemaDefinition,
  isPotentialSchemaPackageEntry,
} from './schemaPackages'

describe('schemaPackages', () => {
  afterEach(() => {
    clearCachedSchemaPackages()
    clearCachedMetainfoScopes()
    globalMetainfo.data = {}
    globalMetainfo.resolvedSections = {}
    globalMetainfo.resolvedCategories = {}
    globalMetainfo.aliasIndex = undefined
    vi.restoreAllMocks()
  })

  it('detects custom schema definition owners from canonical archive refs', () => {
    const ref =
      '/uploads/upload-1/entries/entry-1/archive/definitions/section_definitions/0'

    expect(getSchemaPackageOwner(ref)).toEqual({
      uploadId: 'upload-1',
      entryId: 'entry-1',
    })
    expect(isCustomSchemaDefinition(ref)).toBe(true)
    expect(isCustomSchemaDefinition('nomad.datamodel.data.EntryData')).toBe(
      false,
    )
  })

  it('recognizes archive entries that can contain uploaded schema packages', () => {
    expect(
      isPotentialSchemaPackageEntry({
        entry_id: 'entry-1',
        mainfile: 'schema.archive.yaml',
        parser_name: 'parsers/archive',
      }),
    ).toBe(true)
    expect(
      isPotentialSchemaPackageEntry({
        entry_id: 'entry-1',
        mainfile: 'notes.txt',
        parser_name: 'parsers/archive',
      }),
    ).toBe(false)
  })

  it('fetches schema packages once and registers their metainfo scope', async () => {
    const graph = vi.fn().mockResolvedValue({
      source: {
        entries: {
          'entry-1': {
            archive: {
              metadata: {
                upload_id: 'upload-1',
                entry_id: 'entry-1',
                mainfile: 'schema.archive.yaml',
              },
              definitions: {
                name: 'Uploaded schema',
                section_definitions: [
                  {
                    name: 'UploadedSection',
                    definition_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
                    quantities: [
                      {
                        name: 'order_number',
                        m_def: 'nomad.metainfo.metainfo.Quantity',
                        m_parent_index: 0,
                        type: {type_kind: 'python', type_data: 'int'},
                        shape: [],
                      },
                    ],
                    sub_sections: [],
                    base_sections: [],
                  },
                ],
              },
            },
          },
        },
      },
      entries: {
        'entry-1': {
          upload_id: 'upload-1',
          archive: {
            definitions: {
              name: 'Sanitized schema',
              section_definitions: [
                {
                  name: 'SanitizedSection',
                  quantities: [],
                  sub_sections: [],
                  base_sections: [],
                },
              ],
            },
          },
        },
      },
    })
    const api = {graph} as unknown as Api

    const first = await fetchSchemaPackageForEntry(api, 'entry-1')
    const second = await fetchSchemaPackageForEntry(api, 'entry-1')

    expect(first).toBe(second)
    expect(graph).toHaveBeenCalledTimes(1)
    expect(getCachedSchemaPackages()).toHaveLength(1)
    expect(first?.definitions.name).toBe('Uploaded schema')
    expect(first?.definitions.section_definitions).toEqual([
      expect.objectContaining({
        quantities: [expect.objectContaining({name: 'order_number'})],
      }),
    ])

    const metainfo = createMetainfoForResponse({})
    const section = metainfo.resolveSectionDef(
      'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    )
    expect(section.name).toBe('UploadedSection')
    expect(getUploadedCreateDefinition(first!, section)).toBe(
      '../upload/raw/schema.archive.yaml#/definitions/section_definitions/0',
    )
    expect(
      getUploadedCreateDefinition(first!, section, 'different-upload'),
    ).toBe(
      '../uploads/upload-1/raw/schema.archive.yaml#/definitions/section_definitions/0',
    )
  })

  it('bypasses the in-memory package cache when explicitly refreshed', async () => {
    const graph = vi.fn().mockResolvedValue({
      source: {
        entries: {
          'entry-1': {
            archive: {
              metadata: {upload_id: 'upload-1'},
              definitions: {
                section_definitions: [],
              },
            },
          },
        },
      },
      entries: {},
    })
    const api = {graph} as unknown as Api

    await fetchSchemaPackageForEntry(api, 'entry-1')
    await fetchSchemaPackageForEntry(api, 'entry-1', {forceRefresh: true})

    expect(graph).toHaveBeenCalledTimes(2)
  })

  it('keeps the previous package when an explicit refresh fails', async () => {
    const graph = vi
      .fn()
      .mockResolvedValueOnce({
        source: {
          entries: {
            'entry-1': {
              archive: {
                metadata: {upload_id: 'upload-1'},
                definitions: {section_definitions: []},
              },
            },
          },
        },
        entries: {},
      })
      .mockRejectedValueOnce(new Error('refresh failed'))
    const api = {graph} as unknown as Api

    const first = await fetchSchemaPackageForEntry(api, 'entry-1')
    await expect(
      fetchSchemaPackageForEntry(api, 'entry-1', {forceRefresh: true}),
    ).rejects.toThrow('refresh failed')

    expect(await fetchSchemaPackageForEntry(api, 'entry-1')).toBe(first)
  })

  it('ensures schema packages from custom refs and invalidates by entry', async () => {
    const graph = vi.fn().mockResolvedValue({
      source: {
        entries: {
          'entry-1': {
            archive: {
              metadata: {upload_id: 'upload-1'},
              definitions: {
                section_definitions: [
                  {
                    name: 'UploadedSection',
                    quantities: [],
                    sub_sections: [],
                    base_sections: [],
                  },
                ],
              },
            },
          },
        },
      },
      entries: {},
    })
    const api = {graph} as unknown as Api
    const ref =
      '/uploads/upload-1/entries/entry-1/archive/definitions/section_definitions/0'

    expect(await ensureSchemaPackage(api, ref)).toMatchObject({
      uploadId: 'upload-1',
      entryId: 'entry-1',
    })
    invalidateSchemaPackageForEntry('entry-1')
    expect(getCachedSchemaPackages()).toHaveLength(0)
  })

  it('invalidates upload-local schema packages and fetched metainfo together', async () => {
    const graph = vi.fn().mockResolvedValue({
      source: {
        entries: {
          'entry-1': {
            archive: {
              metadata: {upload_id: 'upload-1'},
              definitions: {
                section_definitions: [
                  {
                    name: 'UploadedSection',
                    quantities: [],
                    sub_sections: [],
                    base_sections: [],
                  },
                ],
              },
            },
          },
        },
      },
      entries: {},
    })
    const api = {graph} as unknown as Api
    addFetchedMetainfoToGlobalCache(
      'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
      {
        section_definitions: [
          {
            name: 'FetchedSection',
            definition_id: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
            quantities: [],
            sub_sections: [],
            base_sections: [],
          },
        ],
      },
    )

    await fetchSchemaPackageForEntry(api, 'entry-1')
    expect(getCachedSchemaPackages()).toHaveLength(1)
    expect(
      globalMetainfo.resolveDef('deadbeefdeadbeefdeadbeefdeadbeefdeadbeef'),
    ).toBeDefined()

    invalidateSchemaRuntimeForUpload('upload-1')

    expect(getCachedSchemaPackages()).toHaveLength(0)
    expect(
      globalMetainfo.resolveDef('deadbeefdeadbeefdeadbeefdeadbeefdeadbeef'),
    ).toBeUndefined()
  })
})
