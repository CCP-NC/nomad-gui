import {screen} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {mockedApi, renderWithRouteData} from '../../utils/testUtils'
import uploadRoute from './uploadRoute'

vi.mock('../../utils/api')

it('loads and initially renders the overview', async () => {
  window.history.replaceState(null, '', '/project1')
  mockedApi.mockResolvedValue({
    project1: {
      upload_name: 'Project 1',
      upload_id: 'project1',
      files: {
        m_response: {
          pagination: {
            page_size: 10,
            page: 0,
            total: 0,
          },
        },
      },
    },
  } as GraphResponse)
  await renderWithRouteData(uploadRoute)
  // The name appears in page title, breadcrumb, navigation = x3f
  expect(await screen.findAllByText(/Project/)).toHaveLength(3)
})
