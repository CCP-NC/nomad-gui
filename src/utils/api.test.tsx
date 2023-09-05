import {GraphRequest} from '../models/requestModels'
import {GraphResponse} from '../models/responseModels'
import api from './api'

type ApiTestParameters = [string, GraphRequest, GraphResponse]
it.each<ApiTestParameters>([
  ['empty', {}, {}],
  [
    'upload',
    {uploads: {p1: {upload_id: '*'}}},
    {
      uploads: {
        p1: {upload_id: 'p1'},
      },
    },
  ],
  [
    'uploads',
    {
      uploads: {
        '*': {upload_id: '*'},
      },
    },
    {
      uploads: {
        m_response: {
          pagination: {
            page: 1,
            page_size: 10,
            total: 10,
          },
          query: {},
        },
        ...Object.fromEntries(
          [...Array(10).keys()].map((key) => [
            `p${key}`,
            {upload_id: `p${key}`},
          ]),
        ),
      },
    },
  ],
  [
    'uploads-page-1',
    {
      uploads: {
        m_request: {
          pagination: {
            page_size: 1,
          },
        },
        '*': {upload_id: '*'},
      },
    },
    {
      uploads: {
        m_response: {
          pagination: {
            page: 1,
            page_size: 1,
            total: 10,
          },
          query: {},
        },
        p0: {upload_id: 'p0'},
      },
    },
  ],
  [
    'uploads-page-n',
    {
      uploads: {
        m_request: {
          pagination: {
            page: 4,
            page_size: 1,
          },
        },
        '*': {upload_id: '*'},
      },
    },
    {
      uploads: {
        m_response: {
          pagination: {
            page: 4,
            page_size: 1,
            total: 10,
          },
          query: {},
        },
        p3: {upload_id: 'p3'},
      },
    },
  ],
])(
  'provide the right response for request %s',
  async (name, request, response) => {
    expect(await api(request)).toEqual(response)
  },
)
