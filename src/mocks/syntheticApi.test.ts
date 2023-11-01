import {
  DirectoryResponse,
  FileResponse,
  UploadResponse,
} from '../models/responseModels'
import {callSyntheticApi, data} from './syntheticApi'

describe('api data', () => {
  it('exits', () => {
    expect(Object.keys(data.uploads)).toHaveLength(10)
  })
})

describe('uploads', () => {
  it('queries', () => {
    const response = callSyntheticApi({uploads: {'*': '*'}})
    expect(response.uploads).toBeTruthy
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
  it('gets', () => {
    const response = callSyntheticApi({
      uploads: {p1: '*'},
    })
    expect(response.uploads?.p1).toBeTypeOf('object')
  })
})

describe('files', () => {
  it('directory', () => {
    const response = callSyntheticApi({
      uploads: {p0: {files: {'*': '*'}}},
    })
    const directory = (response.uploads?.p0 as UploadResponse).files as
      | DirectoryResponse
      | undefined
    expect(directory).toBeTypeOf('object')
    expect(directory).toHaveProperty('m_response')
    expect(directory).toHaveProperty('subDirectory0')
    expect(directory).toHaveProperty('file0')
    expect(directory?.m_is).toBe('Directory')

    expect(directory?.file0).toHaveProperty('size')
  })
  it('file', () => {
    const response = callSyntheticApi({
      uploads: {p0: {files: {file0: {'*': '*'}}}},
    })
    const file = (response.uploads?.p0 as UploadResponse).files?.file0 as
      | FileResponse
      | undefined
    expect(file).toBeTypeOf('object')
    expect(file).toHaveProperty('m_response')
    expect(file?.m_is).toBe('File')
    expect(file).toHaveProperty('size')
  })
})
