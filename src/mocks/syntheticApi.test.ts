import {vi} from 'vitest'

import {EntriesResponse, UploadResponse} from '../models/responseModels'
import {callSyntheticApi} from './syntheticApi'

vi.mock('./syntheticApi.data.json', () => {
  return {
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
})

it('queries', () => {
  const response = callSyntheticApi({uploads: {'*': '*'}})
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

it('gets', () => {
  const response = callSyntheticApi({
    uploads: {p0: '*'},
  })
  expect(response.uploads).not.toHaveProperty('p1')
  expect(response.uploads?.p0).toHaveProperty('upload_name')
  expect(response.uploads?.p0).toHaveProperty('entries')
})

it('does not get children', () => {
  const response = callSyntheticApi({
    uploads: {p0: '*'},
  })
  expect(response.uploads?.p0).toHaveProperty('entries')
  expect(
    Object.keys(
      (response.uploads?.p0 as UploadResponse).entries as EntriesResponse,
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
