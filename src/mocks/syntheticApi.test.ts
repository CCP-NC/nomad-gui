import lodash from 'lodash'
import {vi} from 'vitest'

import {
  EntriesResponse,
  EntryResponse,
  UploadResponse,
  UploadsResponse,
} from '../models/responseModels'
import {JSONObject} from '../utils/types'
import {callSyntheticApi as actualCallSyntheticApi} from './syntheticApi'

const getApiData = vi.fn()
const callSyntheticApi = (request: JSONObject) =>
  actualCallSyntheticApi(request, getApiData())

describe('mongo entities', () => {
  const apiData = {
    uploads: {
      p0: {
        upload_name: 'value',
        entries: {
          e0: {},
        },
      },
      p1: {},
      p2: {},
      p3: {},
      p4: {},
      p5: {},
      p6: {},
      p7: {},
      p8: {},
      p9: {},
    },
  }
  Object.keys(apiData.uploads).forEach((key) => {
    const upload = apiData.uploads[
      key as keyof typeof apiData.uploads
    ] as JSONObject
    upload.upload_id = key
  })

  beforeEach(() => getApiData.mockReturnValue(apiData))

  it('queries', () => {
    const response = callSyntheticApi({uploads: {'*': '*'}})
    expect(response.uploads).toBeTruthy
    expect(response.uploads).toHaveProperty('m_response')
    expect(response.uploads).toHaveProperty('p1')
  })

  it('queries without conditions', () => {
    const response = callSyntheticApi({
      uploads: {
        '*': {upload_name: '*'},
        m_request: {query: {}},
      },
    })
    expect(response.uploads).toBeTruthy
    expect(response.uploads).toHaveProperty('m_response')
    expect(response.uploads).toHaveProperty('p1')
  })

  it('queries with conditions', () => {
    const response = callSyntheticApi({
      uploads: {
        m_request: {
          query: {
            upload_name: ['value'],
          },
        },
        '*': '*',
      },
    })
    expect(response.uploads?.m_response?.pagination).toMatchObject({
      total: 1,
    })
    expect(response.uploads).toHaveProperty('p0')
    expect(response.uploads).not.toHaveProperty('p1')
  })

  it('paginatates with defaults', () => {
    const response = callSyntheticApi({
      uploads: {
        '*': {upload_name: '*'},
        m_request: {pagination: {page: 1, page_size: 10}},
      },
    })
    expect(response.uploads).toBeTruthy
    expect(response.uploads?.m_response?.pagination?.total).toBe(10)
    expect(
      Object.keys(response.uploads as UploadsResponse).filter(
        (key) => key !== 'm_response',
      ).length,
    ).toBe(10)
    expect(response.uploads).toHaveProperty('m_response')
    expect(response.uploads).toHaveProperty('p1')
  })

  it('paginates', () => {
    const response = callSyntheticApi({
      uploads: {
        m_request: {
          pagination: {
            page: 2,
            page_size: 2,
          },
        },
        '*': '*',
      },
    })
    expect(response.uploads).toBeTruthy
    expect(response.uploads).toHaveProperty('m_response')
    expect(response.uploads?.m_response?.pagination).toMatchObject({
      page: 2,
      page_size: 2,
      total: 10,
    })
    expect(response.uploads).not.toHaveProperty('p1')
    expect(response.uploads).toHaveProperty('p2')
    expect(response.uploads).toHaveProperty('p3')
    expect(response.uploads).not.toHaveProperty('p4')
  })

  it('orders', () => {
    const response = callSyntheticApi({
      uploads: {
        m_request: {
          pagination: {
            page: 1,
            page_size: 1,
            order_by: 'upload_id',
            order: 'desc',
          },
        },
        '*': '*',
      },
    })
    expect(response.uploads).toBeTruthy
    expect(response.uploads).not.toHaveProperty('p0')
    expect(response.uploads).not.toHaveProperty('p8')
    expect(response.uploads).toHaveProperty('p9')
  })

  it('gets', () => {
    const response = callSyntheticApi({
      uploads: {p0: '*'},
    })
    expect(response.uploads).not.toHaveProperty('p1')
    expect(response.uploads?.p0).toHaveProperty('upload_name')
    expect(response.uploads?.p0).toHaveProperty('entries')
  })

  it('does not get object contents of children properties', () => {
    const response = callSyntheticApi({
      uploads: {p0: '*'},
    })
    expect(response.uploads?.p0).toHaveProperty('entries')
    expect(
      Object.entries(
        (response.uploads?.p0 as UploadResponse).entries as EntriesResponse,
      ).filter(
        ([key, value]) =>
          !key.startsWith('m_') &&
          lodash.isObject(value) &&
          Object.keys(value).length > 0,
      ),
    ).toHaveLength(0)
  })

  it('does not get parent properties', () => {
    const response = callSyntheticApi({
      uploads: {p0: {entries: {'*': '*'}}},
    })
    expect(response.uploads).not.toHaveProperty('p1')
    expect(response.uploads?.p0).not.toHaveProperty('upload_name')
    expect(response.uploads?.p0).toHaveProperty('entries')
  })
})

describe('archive', () => {
  const m_def = {
    m_def: 'metainfo/package/section_definitions/Section',
  }

  beforeEach(() =>
    getApiData.mockReturnValue({
      uploads: {
        p0: {
          entries: {
            e0: {
              archive: {
                m_def,
                sub_section: {
                  m_def,
                },
                repeated_sub_section: [
                  {
                    m_def,
                  },
                ],
              },
            },
          },
        },
      },
      metainfo: {
        package: {
          section_definitions: {
            Section: {
              name: 'Section',
            },
          },
        },
      },
    }),
  )

  it('includes m_def referneces', () => {
    const response = callSyntheticApi({
      uploads: {p0: {entries: {e0: {archive: '*'}}}},
    })
    const upload = response.uploads?.p0 as UploadResponse
    const entry = upload.entries?.e0 as EntryResponse
    const archive = entry.archive
    expect(archive).toHaveProperty('m_def')
    expect(archive?.m_def?.m_def).toBe(
      'metainfo/package/section_definitions/Section',
    )
    expect(response).toHaveProperty('metainfo')
    expect(response.metainfo).toEqual({
      package: {
        section_definitions: {
          Section: {
            name: 'Section',
          },
        },
      },
    })
  })

  it('allows to query the definition', () => {
    const response = callSyntheticApi({
      uploads: {p0: {entries: {e0: {archive: {m_def: '*'}}}}},
    })
    const upload = response.uploads?.p0 as UploadResponse
    const entry = upload.entries?.e0 as EntryResponse
    const archive = entry.archive
    expect(archive).toHaveProperty('m_def')
    expect(archive?.m_def?.m_def).toBe(
      'metainfo/package/section_definitions/Section',
    )
    expect(response).toHaveProperty('metainfo')
    expect(response.metainfo).toEqual({
      package: {
        section_definitions: {
          Section: {
            name: 'Section',
          },
        },
      },
    })
  })
})
