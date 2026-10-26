import {describe, expect, it, vi} from 'vitest'

import {addDefinitions, mockArchive} from '../components/archive/archive.helper'
import {
  createArchiveStructureRequest,
  withArchiveStructure,
} from '../components/archive/archiveOutline'
import {allArchives} from '../components/archive/useArchive'
import {Filter} from '../legacy/components/search/Filter'
import {MSectionRequest} from '../models/graphRequestModels'
import {GraphResponse, MSectionResponse} from '../models/graphResponseModels'
import {GraphResponseWithSource} from './ApiContext'
import {getDefaultAppOptions, getValidatedAppOptions} from './appQueries'
import {
  applyServerLayoutGraphResponse,
  checkActionEventStreamAvailability,
  createArchiveRequest,
  fetchArchive,
  getActionsOptions,
  getArchiveOptions,
  getArchiveStructureOptions,
  getEntryLogsOptions,
  getEntryReferencesOptions,
  getEntryWithServerLayoutOptions,
  getGroupsByIdsOptions,
  getNorthToolsOptions,
  getPersonalAccessTokensOptions,
  getProjectEntryTypeCountOptions,
  getProjectOptions,
  getProjectsOptions,
  getSearchEntriesOptions,
  getSearchQuantityDefinitionOptions,
  getWorkflowOptions,
  pruneToRequest,
} from './queries'
import {queryKeys} from './queryKeys'

describe('getWorkflowOptions', () => {
  it('requests only workflow descriptors and required metadata', async () => {
    const archive = {
      workflow2: {name: 'workflow'},
      metadata: {entry_id: 'entryId', upload_id: 'uploadId'},
    }
    const api = {
      graph: vi.fn().mockResolvedValue({
        entries: {entryId: {archive}},
      }),
    }

    const options = getWorkflowOptions(api as never, 'entryId')
    const result = await options.queryFn!(undefined as never)

    expect(options.queryKey).toEqual(queryKeys.workflow('entryId'))
    expect(result).toBe(archive)
    const request = api.graph.mock.calls[0][0].entries.entryId.archive
    expect(request.metadata).toEqual({entry_id: '*', upload_id: '*'})
    expect(request.workflow2).toBeDefined()
    expect(JSON.stringify(request.workflow2)).not.toContain('resolved')
    expect(request).not.toHaveProperty('run')
    expect(request).not.toHaveProperty('results')
  })

  it('returns null when the referenced entry is missing', async () => {
    const api = {
      graph: vi.fn().mockResolvedValue({entries: {}}),
    }

    const options = getWorkflowOptions(api as never, 'missing-entry')

    await expect(options.queryFn!(undefined as never)).resolves.toBeNull()
  })
})

describe('getEntryWithServerLayoutOptions', () => {
  it('disables structural sharing for cyclic resolved metainfo', () => {
    const query = getEntryWithServerLayoutOptions({} as never, 'entryId')

    expect(query.structuralSharing).toBe(false)
  })

  it('can suppress the global loading indicator for prefetches', async () => {
    const api = {
      graph: vi.fn().mockResolvedValue({
        entries: {entryId: {metadata: {}}},
        source: {},
      }),
    }

    await getEntryWithServerLayoutOptions(api as never, 'entryId', {
      noLoading: true,
    }).queryFn!(undefined as never)

    expect(api.graph).toHaveBeenCalledWith(expect.anything(), {
      noLoading: true,
    })
  })

  it('uses one graph request and asks for compiled layouts without layout context overfetch', async () => {
    const api = {
      graph: vi.fn().mockResolvedValue({
        entries: {entryId: {metadata: {}}},
        source: {},
      }),
    }

    await getEntryWithServerLayoutOptions(api as never, 'entryId').queryFn!(
      undefined as never,
    )

    expect(api.graph).toHaveBeenCalledTimes(1)
    const entryRequest = api.graph.mock.calls[0][0].entries.entryId
    expect(entryRequest.matching_layouts).toBe('*')
    expect(entryRequest.archive.m_request.directive).toBe('auto_from_layout')
    expect(entryRequest.metadata).toMatchObject({
      entry_type: '*',
      upload_name: '*',
      published: '*',
      main_author: '*',
    })
    expect(entryRequest).not.toHaveProperty('entry_type')
    expect(entryRequest).not.toHaveProperty('published')
    expect(entryRequest).not.toHaveProperty('mainfile')
    expect(entryRequest).not.toHaveProperty('quantities')
    expect(entryRequest).not.toHaveProperty('sections')
    expect(entryRequest).not.toHaveProperty('results')
  })

  it('normalizes graph metadata and mainfile fields for the entry page', async () => {
    const graph = {
      entries: {
        entryId: {
          entry_id: 'entryId',
          upload_id: 'uploadId',
          parser_name: 'parsers/archive',
          mainfile_path: 'main.archive.yaml',
          metadata: {
            entry_type: 'Example entry',
            upload_name: 'Example project',
            published: true,
          },
          matching_layouts: [{id: 'default'}],
          default_layout_id: 'default',
          resolved_layout_id: 'default',
          resolved_archive_request: {data: '*'},
        },
      },
      source: {},
    } as unknown as GraphResponseWithSource

    const query = getEntryWithServerLayoutOptions(
      {graph: vi.fn().mockResolvedValue(graph)} as never,
      'entryId',
    )
    const result = await query.queryFn!(undefined as never)

    expect(result.entry).toMatchObject({
      entry_id: 'entryId',
      upload_id: 'uploadId',
      parser_name: 'parsers/archive',
      mainfile: 'main.archive.yaml',
      entry_type: 'Example entry',
      upload_name: 'Example project',
      published: true,
      matching_layouts: [{id: 'default'}],
      default_layout_id: 'default',
      resolved_layout_id: 'default',
      resolved_archive_request: {data: '*'},
    })
    expect(result.graph).toBe(graph)
  })

  it('hydrates the archive before resolving the query', async () => {
    const resolvedArchiveRequest = {data: {value: '*'}} as MSectionRequest
    const archiveResponse = addDefinitions({data: {value: 'ready'}})
    const graph = {
      entries: {
        entryId: {
          entry_id: 'entryId',
          upload_id: 'uploadId',
          mainfile_path: 'main.archive.yaml',
          metadata: {},
          archive: archiveResponse,
          resolved_archive_request: resolvedArchiveRequest,
        },
      },
      source: {entries: {entryId: {archive: archiveResponse}}},
    } as unknown as GraphResponseWithSource

    const query = getEntryWithServerLayoutOptions(
      {graph: vi.fn().mockResolvedValue(graph)} as never,
      'entryId',
    )
    await query.queryFn!(undefined as never)

    const archive = allArchives.get('entryId')
    expect(archive?.getValue('data/value')).toBe('ready')
    expect(archive?.hasRequestBeenMade(resolvedArchiveRequest)).toBe(true)
  })
})

describe('applyServerLayoutGraphResponse', () => {
  it('releases a failed update so a retry reports the original merge error', () => {
    const archive = mockArchive()
    const mergeError = new Error('Invalid archive shape')
    vi.spyOn(archive, 'commitUpdate').mockImplementation(() => {
      throw mergeError
    })
    const response = {
      entries: {entryId: {archive: addDefinitions({data: {value: 'ready'}})}},
    } as unknown as GraphResponse

    for (let attempt = 0; attempt < 2; attempt++) {
      expect(() =>
        applyServerLayoutGraphResponse('entryId', response, {}, archive),
      ).toThrow(mergeError)
    }
    expect(archive.hasRequestBeenMade({})).toBe(false)
  })

  it('hydrates and refreshes legacy singleton subsections declared as repeating', () => {
    const archive = mockArchive()
    const request = {
      workflow2: {
        method: {thermostat_parameters: {reference_temperature: '*'}},
      },
    } as MSectionRequest

    for (const temperature of [1000, 1100]) {
      const rawPayload = {
        workflow2: {
          method: {thermostat_parameters: {reference_temperature: temperature}},
        },
      }
      const payload = addDefinitions(structuredClone(rawPayload))
      const method = (payload.workflow2 as MSectionResponse)
        .method as MSectionResponse
      const definition = method.m_def as {
        all_sub_sections: Record<string, {repeats: boolean}>
      }
      definition.all_sub_sections.thermostat_parameters.repeats = true
      const response = {
        entries: {
          entryId: {archive: payload, resolved_archive_request: request},
        },
        source: {
          entries: {entryId: {archive: rawPayload}},
        },
      } as unknown as GraphResponse

      applyServerLayoutGraphResponse('entryId', response, request, archive)

      expect(
        archive.getValue(
          'workflow2/method/thermostat_parameters/reference_temperature',
        ),
      ).toBe(temperature)
      expect(archive.hasRequestBeenMade(request)).toBe(true)
    }
  })

  it('merges a fresh payload even when the resolved request hash already exists', () => {
    const request = {data: {value: '*'}} as MSectionRequest
    const archive = mockArchive({
      data: addDefinitions({data: {value: 'old'}}),
    })
    archive.markRequestBeenMade(request)
    const freshArchive = addDefinitions({data: {value: 'fresh'}})
    const response = {
      entries: {
        entryId: {
          archive: freshArchive,
          resolved_archive_request: request,
        },
      },
      source: {entries: {entryId: {archive: freshArchive}}},
    } as unknown as GraphResponse

    applyServerLayoutGraphResponse('entryId', response, request, archive)

    expect(archive.getValue('data/value')).toBe('fresh')
  })
})

describe('fetchArchive', () => {
  it('uses local unsaved subsection data instead of refetching missing indexed paths', async () => {
    const archive = mockArchive({
      data: {
        m_def: {
          name: 'EntryArchive',
          all_properties: {},
        },
        data: {
          m_def: {
            name: 'Data',
            all_properties: {},
          },
          components: [
            {
              m_def: {
                name: 'Component',
                all_properties: {},
              },
            },
          ],
        },
      },
      changes: [
        {
          action: 'upsert',
          path: 'data/components/0',
          new_value: {
            m_def: {
              name: 'Component',
              all_properties: {},
            },
          },
        },
      ],
    })
    const api = {
      graph: vi.fn(),
    }

    const result = await fetchArchive(
      api as never,
      'entryId',
      'data/components/0',
    )

    expect(api.graph).not.toHaveBeenCalled()
    expect(result).toBeUndefined()
    expect(archive.getValue('data/components/0')).toBeDefined()
  })

  it('preserves topology arrays when a subsection response contains a placeholder', async () => {
    const richArchive = addDefinitions({
      results: {
        material: {
          topology: [
            {
              system_id: 'root',
              child_systems: ['child'],
            },
            {
              system_id: 'child',
              parent_system: 'root',
            },
          ],
        },
      },
    })
    const results = richArchive.results as MSectionResponse
    const material = results.material as MSectionResponse
    const topology = material.topology as MSectionResponse[]
    const partialArchive = {
      m_def: richArchive.m_def,
      results: {
        m_def: results.m_def,
        material: {
          m_def: material.m_def,
          topology: [
            {
              m_def: topology[0].m_def,
              system_id: 'root',
              child_systems: {},
            },
          ],
        },
      },
    } as MSectionResponse
    const rawPartialArchive = {
      ...partialArchive,
      results: {
        ...(partialArchive.results as MSectionResponse),
        material: {
          ...((partialArchive.results as MSectionResponse)
            .material as MSectionResponse),
          topology: [
            {
              m_def: topology[0].m_def,
              system_id: 'root',
              child_systems:
                '__INTERNAL__:#/results/material/topology/0/child_systems',
            },
          ],
        },
      },
    } as MSectionResponse
    const archive = mockArchive({data: richArchive})
    const api = {
      graph: vi.fn().mockResolvedValue({
        entries: {entryId: {archive: partialArchive}},
        source: {entries: {entryId: {archive: rawPartialArchive}}},
      }),
    }

    await fetchArchive(api as never, 'entryId', 'results/material')

    expect(
      archive.getValue('results/material/topology/0/child_systems'),
    ).toEqual(['child'])
  })
})

describe('getArchiveOptions', () => {
  it('can suppress the global loading indicator for prefetches', async () => {
    const archive = mockArchive()
    const archiveResponse = addDefinitions({data: {value: 'ready'}})
    const graph = {
      entries: {entryId: {archive: archiveResponse}},
      source: {entries: {entryId: {archive: archiveResponse}}},
    } as unknown as GraphResponseWithSource
    const api = {graph: vi.fn().mockResolvedValue(graph)}

    await getArchiveOptions(api as never, 'entryId', 'data', {
      noLoading: true,
    }).queryFn!(undefined as never)

    expect(api.graph).toHaveBeenCalledWith(expect.anything(), {
      noLoading: true,
    })
    expect(archive.getValue('data/value')).toBe('ready')
  })

  it('hydrates Archive but caches only a small completion token', async () => {
    const archive = mockArchive()
    const archiveResponse = addDefinitions({data: {value: 'ready'}})
    const graph = {
      entries: {entryId: {archive: archiveResponse}},
      source: {entries: {entryId: {archive: archiveResponse}}},
    } as unknown as GraphResponseWithSource
    const api = {graph: vi.fn().mockResolvedValue(graph)}

    const query = getArchiveOptions(api as never, 'entryId', 'data')
    const result = await query.queryFn!(undefined as never)

    expect(result).toEqual({entryId: 'entryId', path: 'data'})
    expect(result).not.toBe(graph)
    expect(archive.getValue('data/value')).toBe('ready')
    expect(query.gcTime).toBe(5 * 60 * 1000)
  })

  it('returns only a completion token when a local unsaved subsection is used', async () => {
    const archive = mockArchive({
      data: addDefinitions({data: {local: 'value'}}),
      changes: [
        {
          action: 'upsert',
          path: 'data/local',
          new_value: 'value',
        },
      ],
    })
    const api = {graph: vi.fn()}

    const query = getArchiveOptions(api as never, 'entryId', 'data/local')
    const result = await query.queryFn!(undefined as never)

    expect(api.graph).not.toHaveBeenCalled()
    expect(result).toEqual({entryId: 'entryId', path: 'data/local'})
    expect(result).not.toBe(archive.getValue(''))
  })

  it('returns only a completion token when an archive request is cancelled', async () => {
    mockArchive()
    const api = {
      graph: vi.fn().mockRejectedValue({code: 'ERR_CANCELED'}),
    }

    const query = getArchiveOptions(api as never, 'entryId', 'data')
    const result = await query.queryFn!(undefined as never)

    expect(result).toEqual({entryId: 'entryId', path: 'data'})
  })
})

describe('getEntryLogsOptions', () => {
  it('returns processing logs from queryFn without a select transformation', async () => {
    const processingLogs = [{event: 'started'}]
    const graph = {
      entries: {entryId: {archive: {processing_logs: processingLogs}}},
    }
    const api = {graph: vi.fn().mockResolvedValue(graph)}

    const query = getEntryLogsOptions(api as never, 'entryId')
    const result = await query.queryFn!(undefined as never)

    expect(result).toBe(processingLogs)
    expect(query).not.toHaveProperty('select')
  })
})

describe('getActionsOptions', () => {
  it('builds a query key with page_size and upload_id', () => {
    const api = {get: vi.fn()}
    const query = getActionsOptions(api as never, {
      page_size: 5,
      upload_id: 'upload-123',
    })

    expect(query.queryKey).toEqual(
      queryKeys.actions.list({page_size: 5, upload_id: 'upload-123'}),
    )
  })

  it('passes cursor and upload_id as query params', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({items: [], next_cursor: null, total: 0}),
    }
    const query = getActionsOptions(api as never, {
      page_size: 7,
      upload_id: 'upload-xyz',
    })

    await query.queryFn!({pageParam: 'cursor-token'} as never)

    expect(api.get).toHaveBeenCalledWith('actions', {
      params: {
        page_size: '7',
        cursor: 'cursor-token',
        upload_id: 'upload-xyz',
      },
    })
  })
})

describe('getPersonalAccessTokensOptions', () => {
  it.each([
    {
      summaryFilter: 'all',
      expected: {
        state: null,
        revoked: null,
        hasExpiresBefore: false,
        hasExpiresAfter: false,
      },
    },
    {
      summaryFilter: 'active',
      expected: {
        state: 'active',
        revoked: null,
        hasExpiresBefore: false,
        hasExpiresAfter: false,
      },
    },
    {
      summaryFilter: 'revoked',
      expected: {
        state: null,
        revoked: 'true',
        hasExpiresBefore: false,
        hasExpiresAfter: false,
      },
    },
    {
      summaryFilter: 'expired',
      expected: {
        state: null,
        revoked: 'false',
        hasExpiresBefore: true,
        hasExpiresAfter: false,
      },
    },
    {
      summaryFilter: 'expiringSoon',
      expected: {
        state: 'active',
        revoked: null,
        hasExpiresBefore: true,
        hasExpiresAfter: true,
      },
    },
  ])(
    'maps summaryFilter=$summaryFilter to the expected query params',
    async ({summaryFilter, expected}) => {
      vi.useFakeTimers()
      try {
        vi.setSystemTime(new Date('2026-04-20T10:00:00.000Z'))

        const api = {
          get: vi.fn().mockResolvedValue({}),
        }

        await getPersonalAccessTokensOptions(api as never, {
          page: 1,
          page_size: 15,
          summaryFilter: summaryFilter as
            'all' | 'active' | 'revoked' | 'expired' | 'expiringSoon',
        }).queryFn!(undefined as never)

        const calledUrl = api.get.mock.calls[0][0] as string
        const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')

        expect(params.get('state')).toBe(expected.state)
        expect(params.get('revoked')).toBe(expected.revoked)
        expect(params.has('expires_before')).toBe(expected.hasExpiresBefore)
        expect(params.has('expires_after')).toBe(expected.hasExpiresAfter)
      } finally {
        vi.useRealTimers()
      }
    },
  )

  it('builds the PAT list request from route search state', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({}),
    }

    await getPersonalAccessTokensOptions(api as never, {
      page: 2,
      page_size: 15,
      order_by: 'name',
      order: 'asc',
      search: 'demo token',
      summaryFilter: 'expired',
    }).queryFn!(undefined as never)

    expect(api.get).toHaveBeenCalledWith(
      expect.stringContaining(
        'auth/pats?page=2&page_size=15&order_by=name_asc&search=demo+token',
      ),
    )
    expect(api.get).toHaveBeenCalledWith(
      expect.stringContaining('revoked=false'),
    )
    expect(api.get).toHaveBeenCalledWith(
      expect.stringContaining('expires_before='),
    )
  })
})

describe('getProjectsOptions', () => {
  it('uses plain upload_name query when fuzzy switch is disabled', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({}),
    }

    await getProjectsOptions(api as never, {
      upload_name: 'alpha beta',
      page: 1,
      page_size: 20,
    }).queryFn!(undefined as never)

    const calledUrl = api.get.mock.calls[0][0] as string
    const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')
    const uploadNameQuery = params.get('upload_name')

    expect(uploadNameQuery).toBe('alpha beta')
  })

  it.each([
    {search: {owned: false}, params: {is_owned: false}},
    {search: {owned: true}, params: {is_owned: true}},
  ])(
    'maps owned=$search.owned to is_owned=$params.is_owned in the request URL',
    async ({search, params: expected}) => {
      const api = {
        get: vi.fn().mockResolvedValue({}),
      }

      await getProjectsOptions(api as never, search).queryFn!(
        undefined as never,
      )

      const calledUrl = api.get.mock.calls[0][0] as string
      const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')
      expect(params.has('is_owned')).toBe(expected.is_owned)
      expect(params.has('owned')).toBe(false)
    },
  )

  it.each([
    {search: {}, expectPresent: false},
    {search: {is_published: false}, expectPresent: true, expected: 'false'},
    {search: {is_published: true}, expectPresent: true, expected: 'true'},
  ])(
    'passes is_published through to the request URL as-is, omitting it when unset',
    async ({search, expectPresent, expected}) => {
      const api = {
        get: vi.fn().mockResolvedValue({}),
      }

      await getProjectsOptions(api as never, search).queryFn!(
        undefined as never,
      )

      const calledUrl = api.get.mock.calls[0][0] as string
      const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')
      expect(params.has('is_published')).toBe(expectPresent)
      if (expectPresent) {
        expect(params.get('is_published')).toBe(expected)
      }
    },
  )
})

describe('getProjectOptions', () => {
  it('requests DOI with a wildcard so projects without a DOI still load', async () => {
    const graphResponse = {
      uploads: {
        projectId: {upload_id: 'projectId', published: true, doi: null},
      },
      source: {},
    } as unknown as GraphResponseWithSource
    const api = {graph: vi.fn().mockResolvedValue(graphResponse)}
    const query = getProjectOptions(api as never, 'projectId')

    const response = await query.queryFn!(undefined as never)

    expect(api.graph.mock.calls[0][0].uploads.projectId.doi).toBe('*')
    expect(query.select!(response)).toMatchObject({
      upload_id: 'projectId',
      published: true,
      doi: null,
    })
  })

  it('counts unique entry types for a project through a terms aggregation', async () => {
    const api = {
      query: vi.fn().mockResolvedValue({
        aggregations: {
          entry_types: {
            terms: {
              data: [
                {value: 'Type A', count: 2},
                {value: 'Type B', count: 1},
              ],
            },
          },
        },
      }),
    }
    const query = getProjectEntryTypeCountOptions(api as never, 'projectId')

    const count = await query.queryFn!(undefined as never)
    const request = api.query.mock.calls[0][0]

    expect(request.query).toEqual({upload_id: ['projectId']})
    expect(request.aggregations.entry_types.terms).toEqual({
      quantity: 'entry_type',
      size: 10000,
    })
    expect(count).toBe(2)
  })
})

describe('getGroupsByIdsOptions', () => {
  it('fetches the requested groups by ID', async () => {
    const groups = [
      {group_id: 'group-1', group_name: 'Group One'},
      {group_id: 'group 2', group_name: 'Group Two'},
    ]
    const api = {
      groups: vi.fn().mockResolvedValue({data: groups}),
    }
    const query = getGroupsByIdsOptions(api as never, ['group-1', 'group 2'])

    const result = await query.queryFn!(undefined as never)

    expect(api.groups).toHaveBeenCalledWith(
      'groups?group_id=group-1&group_id=group%202',
    )
    expect(result).toEqual(groups)
  })
})

describe('getValidatedAppOptions', () => {
  it('sends an inline app config for validation and resolves its search quantities', async () => {
    const app = {
      label: 'Entries',
      path: 'entries',
      category: 'All',
      required: {include: ['entry_id']},
    }
    const response = {
      app: {label: 'Entries', path: 'entries', category: 'All'},
      search_quantities: {entry_name: {quantity: 'entry_name'}},
    }
    const api = {post: vi.fn().mockResolvedValue(response)}
    const query = getValidatedAppOptions(api as never, app)
    const result = await query.queryFn!(undefined as never)

    expect(api.post).toHaveBeenCalledWith('apps/validate', {
      label: 'Entries',
      path: 'entries',
      category: 'All',
    })
    expect(query.queryKey).toEqual(queryKeys.validatedApp(app))
    const selected = result
    expect(selected.searchQuantities.entry_name).toBeInstanceOf(Filter)
    // 'required' is stripped by the API and has to be restored from the input.
    expect(selected.app.required).toEqual({include: ['entry_id']})
  })

  it('uses the given cache key when one is provided', () => {
    const api = {post: vi.fn()}
    const query = getValidatedAppOptions(api as never, {}, ['custom', 'key'])

    expect(query.queryKey).toEqual(['custom', 'key'])
  })
})

describe('getDefaultAppOptions', () => {
  it('includes all displayed and permission fields in the default app body', async () => {
    const response = {
      app: {
        label: 'Project Entries',
        path: 'entries',
        category: 'All',
      },
      search_quantities: {},
    }
    const api = {post: vi.fn().mockResolvedValue(response)}
    const query = getDefaultAppOptions(api as never, ['project-1'])
    const result = await query.queryFn!(undefined as never)

    expect(api.post).toHaveBeenCalledWith(
      'apps/validate',
      expect.not.objectContaining({required: expect.anything()}),
    )
    expect(api.post).toHaveBeenCalledWith(
      'apps/validate',
      expect.objectContaining({
        columns: expect.arrayContaining([
          expect.objectContaining({
            search_quantity: 'process_status',
            selected: true,
          }),
        ]),
      }),
    )
    expect(result.app.required).toEqual(
      expect.objectContaining({
        include: expect.arrayContaining([
          'entry_id',
          'process_status',
          'with_embargo',
        ]),
      }),
    )
  })

  it('locks the search to the project when there are no included entries', async () => {
    const api = {
      post: vi.fn().mockResolvedValue({app: {}, search_quantities: {}}),
    }
    const query = getDefaultAppOptions(api as never, ['project-1'])
    await query.queryFn!(undefined as never)

    expect(api.post).toHaveBeenCalledWith(
      'apps/validate',
      expect.objectContaining({filters_locked: {upload_id: ['project-1']}}),
    )
  })

  it('adds included entries created before the timestamp to the locked filters', async () => {
    const api = {
      post: vi.fn().mockResolvedValue({app: {}, search_quantities: {}}),
    }
    const includedQuery = {upload_id: {any: ['project-2']}}
    const timestamp = '2026-01-01T00:00:00'
    const query = getDefaultAppOptions(api as never, ['project-1'], {
      query: includedQuery,
      timestamp,
    })
    await query.queryFn!(undefined as never)

    const filtersLocked = {
      or: [
        {upload_id: ['project-1']},
        {and: [includedQuery, {entry_create_time: {lte: timestamp}}]},
      ],
    }
    expect(api.post).toHaveBeenCalledWith(
      'apps/validate',
      expect.objectContaining({filters_locked: filtersLocked}),
    )
    expect(query.queryKey).toEqual(
      queryKeys.defaultApp(['project-1'], filtersLocked),
    )
  })
})

describe('getSearchEntriesOptions', () => {
  it('calls api.query with the search body and returnRequest:true', async () => {
    const expectedResponse = {response: {data: []}}
    const api = {
      query: vi.fn().mockResolvedValue(expectedResponse),
    }
    const search = {
      owner: 'visible',
      query: {entry_type: 'Sample'},
      pagination: {page: 1, page_size: 10},
    }

    const result = await getSearchEntriesOptions(api as never, search as never)
      .queryFn!(undefined as never)

    expect(api.query).toHaveBeenCalledWith(search, {
      returnRequest: true,
      noLoading: false,
    })
    expect(result).toBe(expectedResponse)
  })

  it('can skip the loading indicator', async () => {
    const api = {query: vi.fn().mockResolvedValue({})}
    const search = {query: {entry_type: 'Sample'}}

    await getSearchEntriesOptions(api as never, search as never, true).queryFn!(
      undefined as never,
    )

    expect(api.query).toHaveBeenCalledWith(search, {
      returnRequest: true,
      noLoading: true,
    })
  })

  it('uses a cache key that includes the search body', () => {
    const api = {query: vi.fn()}
    const search = {query: {entry_type: 'Sample'}}

    const query = getSearchEntriesOptions(api as never, search as never)

    expect(query.queryKey).toEqual(queryKeys.searchEntries(search as never))
  })
})

describe('getSearchQuantityDefinitionOptions', () => {
  it('returns a Filter instance when the API returns a matching quantity', async () => {
    const api = {
      searchQuantities: vi
        .fn()
        .mockResolvedValue([{quantity: 'entry_type', name: 'entry_type'}]),
    }

    const result = await getSearchQuantityDefinitionOptions(
      api as never,
      'entry_type',
    ).queryFn!(undefined as never)

    expect(api.searchQuantities).toHaveBeenCalledWith({
      query: {input: 'entry_type'},
      pagination: {page_size: 1, page: 1},
    })
    expect(result).toBeInstanceOf(Filter)
  })

  it('throws when the API returns no result', async () => {
    const api = {
      searchQuantities: vi.fn().mockResolvedValue([]),
    }

    await expect(
      getSearchQuantityDefinitionOptions(api as never, 'missing').queryFn!(
        undefined as never,
      ),
    ).rejects.toThrow(/Could not fetch search quantity definition for missing/)
  })

  it('throws when the API returns a different quantity', async () => {
    const api = {
      searchQuantities: vi
        .fn()
        .mockResolvedValue([
          {quantity: 'something_else', name: 'something_else'},
        ]),
    }

    await expect(
      getSearchQuantityDefinitionOptions(api as never, 'entry_type').queryFn!(
        undefined as never,
      ),
    ).rejects.toThrow(
      /Could not fetch search quantity definition for entry_type/,
    )
  })
})

describe('getProjectsQueryOwned', () => {
  it.each([
    {search: {owned: false}, params: {is_owned: false}},
    {search: {owned: true}, params: {is_owned: true}},
  ])(
    'maps owned=$search.owned to is_owned=$params.is_owned in the request URL',
    async ({search, params: expected}) => {
      const api = {
        get: vi.fn().mockResolvedValue({}),
      }

      await getProjectsOptions(api as never, search).queryFn!(
        undefined as never,
      )

      const calledUrl = api.get.mock.calls[0][0] as string
      const params = new URLSearchParams(calledUrl.split('?')[1] ?? '')
      expect(params.has('is_owned')).toBe(expected.is_owned)
      expect(params.has('owned')).toBe(false)
    },
  )
})
describe('checkActionEventStreamAvailability', () => {
  it('returns false when the backend reports streaming is unavailable', async () => {
    const api = {
      stream: vi.fn().mockResolvedValue(new Response('', {status: 409})),
    }

    await expect(
      checkActionEventStreamAvailability(api as never, 'instance-1'),
    ).resolves.toBe(false)
  })

  it('returns true when the SSE endpoint opens successfully', async () => {
    const api = {
      stream: vi.fn().mockResolvedValue(
        new Response('data: {}\n\n', {
          status: 200,
          headers: {'Content-Type': 'text/event-stream'},
        }),
      ),
    }

    await expect(
      checkActionEventStreamAvailability(api as never, 'instance-2'),
    ).resolves.toBe(true)

    expect(api.stream).toHaveBeenCalledWith(
      'actions/instance-2/events',
      expect.objectContaining({
        headers: {Accept: 'text/event-stream'},
      }),
    )
  })

  it('returns false when the endpoint is missing on older backends', async () => {
    const api = {
      stream: vi.fn().mockResolvedValue(new Response('', {status: 404})),
    }

    await expect(
      checkActionEventStreamAvailability(api as never, 'instance-3'),
    ).resolves.toBe(false)
  })

  it('returns false when opening the event stream aborts or times out', async () => {
    const abortError = new DOMException(
      'The operation was aborted.',
      'AbortError',
    )
    const api = {
      stream: vi.fn().mockRejectedValue(abortError),
    }

    await expect(
      checkActionEventStreamAvailability(api as never, 'instance-4'),
    ).resolves.toBe(false)
  })
})

describe('getNorthToolsOptions', () => {
  it('fetches the legacy north/ list and reduces it to a record keyed by tool name', async () => {
    const api = {
      get: vi.fn().mockResolvedValue({
        data: [
          {name: 'jupyter', title: 'Jupyter'},
          {name: 'vesta', title: 'Vesta'},
        ],
      }),
    }
    const options = getNorthToolsOptions(api as never)
    const data = await options.queryFn!(undefined as never)

    expect(api.get).toHaveBeenCalledWith('north/')
    const record = options.select!(data as never)
    expect(Object.keys(record)).toEqual(['jupyter', 'vesta'])
    expect(record.jupyter.title).toBe('Jupyter')
  })
})

describe('getEntryReferencesOptions', () => {
  it('maps the Activity datetime search quantity from nested response data', async () => {
    const activityStartTime = '2026-09-29T10:30:00Z'
    const api = {
      query: vi.fn().mockResolvedValue({
        data: [
          {
            entry_id: 'activity-entry',
            entry_name: 'Activity',
            entry_create_time: '2026-09-29T10:00:00Z',
            upload_id: 'upload-id',
            upload_name: 'Activity upload',
            upload_create_time: '2026-09-29T09:00:00Z',
            authors: [{first_name: 'Ada', last_name: 'Lovelace'}],
            data: {datetime: activityStartTime},
            results: {eln: {lab_ids: ['sample-id']}},
          },
        ],
      }),
    }

    const options = getEntryReferencesOptions(api as never, 'sample-entry', {
      mode: 'sample-history',
    })
    const response = await options.queryFn!(undefined as never)
    const selected = options.select!(response)

    expect(api.query.mock.calls[0][0].required.include).toEqual(
      expect.arrayContaining([
        'data.datetime#nomad.datamodel.metainfo.basesections.v1.Activity',
        'entry_create_time',
        'upload_name',
        'upload_create_time',
        'authors',
        'results.eln.lab_ids',
      ]),
    )
    expect(selected[0]).toMatchObject({
      entry_id: 'activity-entry',
      activity_start_time: activityStartTime,
      lab_ids: ['sample-id'],
    })
  })
})

describe('archive navigation request', () => {
  const ref = '__INTERNAL__:../uploads/u/archive/e#/section'

  it('sends the structure of the path with the content request', async () => {
    const archive = mockArchive()
    const response = addDefinitions({data: {value: 'ready'}})
    const api = {
      graph: vi.fn().mockResolvedValue({
        entries: {entryId: {archive: response}},
        source: {entries: {entryId: {archive: response}}},
      }),
    }

    await fetchArchive(api as never, 'entryId', 'data')

    const request = api.graph.mock.calls[0][0].entries.entryId
    expect(request).toEqual(
      withArchiveStructure(createArchiveRequest('data'), 'data'),
    )
    expect(request.archive.m_request).toMatchObject({
      include_quantities: false,
      // the tree labels the sections by their label quantities
      include_label_quantities: true,
      depth: 2,
    })
    // the displayed section asks for its quantities, which it would not get
    // by inheriting the settings of the path
    expect(request.archive.data.m_request).toMatchObject({
      depth: 2,
      include_definition: 'both',
      include_quantities: true,
    })
    // only the content request counts as made
    expect(
      archive.hasRequestBeenMade(
        createArchiveRequest('data').archive as MSectionRequest,
      ),
    ).toBe(true)
  })

  it('merges the content into the archive and everything into the raw archive', async () => {
    const archive = mockArchive()
    const processed = addDefinitions({
      data: {value: 'ready'},
      other: {value: 'sibling'},
    })
    const raw = {
      ...structuredClone(processed),
      m_response: {subsection_lists: {}},
    }
    const api = {
      graph: vi.fn().mockResolvedValue({
        entries: {entryId: {archive: processed}},
        source: {entries: {entryId: {archive: raw}}},
      }),
    }

    await fetchArchive(api as never, 'entryId', 'data')

    expect(archive.getValue('data/value')).toBe('ready')
    // the structure of the path is not merged into the processed archive
    expect(archive.getValue('other')).toBeUndefined()
    expect(archive.getSourceValue('other/value')).toBe('sibling')
    expect(archive.getSourceValue('m_response')).toEqual({
      subsection_lists: {},
    })
  })

  it('drops sections that saved changes removed', async () => {
    const response = addDefinitions({data: {value: 'ready'}})
    const api = {
      graph: vi.fn().mockResolvedValue({
        entries: {entryId: {archive: response}},
        source: {entries: {entryId: {archive: response}}},
      }),
    }
    const archive = mockArchive()
    archive.mergeSource({data: {removed: ref}} as unknown as MSectionResponse)

    // responses are merged, a section is never removed by a refetch alone
    await fetchArchive(api as never, 'entryId', 'data')
    expect(archive.getSourceValue('data/removed')).toBe(ref)
    expect(archive.getSourceValue('data/value')).toBe('ready')

    // after a save the raw archive is loaded anew
    archive.clearChangeStack()
    await fetchArchive(api as never, 'entryId', 'data')
    expect(archive.getSourceValue('data/removed')).toBeUndefined()
    expect(archive.getSourceValue('data/value')).toBe('ready')
  })

  it('requests again when changes were saved during a request', async () => {
    const graph = (value: string) => {
      const response = addDefinitions({data: {value}})
      return {
        entries: {entryId: {archive: response}},
        source: {entries: {entryId: {archive: response}}},
      }
    }
    let respond: (value: unknown) => void = () => {}
    const api = {
      graph: vi.fn(() => new Promise((resolve) => (respond = resolve))),
    }
    const archive = mockArchive({data: addDefinitions({data: {}})})

    // the section is requested, then changes are saved, then the response
    // arrives: it may show the archive before the save
    const section = fetchArchive(api as never, 'entryId', 'data')
    archive.clearChangeStack()
    respond(graph('before the save'))
    await vi.waitFor(() => expect(api.graph).toHaveBeenCalledTimes(2))
    expect(archive.getValue('data/value')).toBeUndefined()
    expect(archive.sourceArchive).toEqual({})
    respond(graph('after the save'))
    await section
    expect(archive.getValue('data/value')).toBe('after the save')
    expect(archive.getSourceValue('data/value')).toBe('after the save')

    // the same for the structure of a node
    const structure = getArchiveStructureOptions(
      api as never,
      'entryId',
      'data',
      'section',
      1,
    ).queryFn!(undefined as never)
    archive.clearChangeStack()
    respond(graph('before the next save'))
    await vi.waitFor(() => expect(api.graph).toHaveBeenCalledTimes(4))
    expect(archive.getSourceValue('data/value')).toBe('after the save')
    respond(graph('after the next save'))
    await structure
    expect(archive.getSourceValue('data/value')).toBe('after the next save')
  })

  it('prunes a response to the content request', () => {
    const response = {
      m_def: 'root',
      m_response: {subsection_lists: {}},
      data: {
        m_def: 'data',
        m_response: {subsection_lists: {}},
        name: 'n',
        items: [null, null, {m_def: 'i', q: 1, leaves: []}],
        other: {m_def: 'other'},
      },
      metadata: {m_def: 'metadata'},
    } as unknown as MSectionResponse
    const request = {
      m_request: {},
      m_def: {},
      data: {m_request: {}, 'items[2]': {m_request: {}}},
    } as unknown as MSectionRequest
    expect(pruneToRequest(response, request)).toEqual({
      m_def: 'root',
      data: {
        m_def: 'data',
        items: [null, null, {m_def: 'i', q: 1, leaves: []}],
      },
    })
  })

  it('loads the structure of a node into the raw archive only', async () => {
    const archive = mockArchive({data: addDefinitions({data: {}})})
    const processed = {data: {items: [{}, {}]}}
    const raw = {
      data: {
        m_response: {
          subsection_lists: {items: {pagination: {page_size: 20, total: 2}}},
        },
        items: [{leaves: ref}, {}],
      },
    }
    const api = {
      graph: vi.fn().mockResolvedValue({
        entries: {entryId: {archive: processed}},
        source: {entries: {entryId: {archive: raw}}},
      }),
    }
    const options = getArchiveStructureOptions(
      api as never,
      'entryId',
      'data/items',
      'list',
      1,
    )
    expect(options.queryKey).toEqual(
      queryKeys.archive.treeStructure('entryId', 'data/items', 1),
    )

    const result = await options.queryFn!(undefined as never)

    expect(result).toEqual({entryId: 'entryId', nodeId: 'data/items', page: 1})
    expect(api.graph).toHaveBeenCalledWith(
      {
        entries: {
          entryId: {
            archive: createArchiveStructureRequest('data/items', 1, 'list'),
          },
        },
      },
      {noLoading: true},
    )
    expect(archive.getSourceValue('data/items/0/leaves')).toBe(ref)
    expect(
      archive.getSourceValue('data/m_response/subsection_lists/items'),
    ).toEqual({pagination: {page_size: 20, total: 2}})
    expect(archive.getValue('data/items')).toBeUndefined()
  })
})
