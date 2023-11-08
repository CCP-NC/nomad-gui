import {screen} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {mockedApi, renderWithRouteData} from '../../utils/testUtils'
import uploadRoute from './uploadRoute'

vi.mock('../../utils/api')

it('loads and initially renders the overview', async () => {
  window.history.replaceState(null, '', '/uploads/project1/overview')
  mockedApi.mockResolvedValue({
    uploads: {
      project1: {
        upload_name: 'Project 1',
        upload_id: 'project1',
      },
    },
  } as GraphResponse)
  await renderWithRouteData(uploadRoute)
  expect(await screen.findByText('Project 1')).toBeInTheDocument()
})
