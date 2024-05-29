import {screen, waitFor} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {
  importLazyComponents,
  mockedApi,
  renderWithRouteData,
} from '../../utils/testUtils'
import uploadRoute from './uploadRoute'

vi.mock('../../utils/api')

describe('UploadPage', () => {
  beforeAll(async () => importLazyComponents(uploadRoute))
  it('loads and initially renders the overview', async () => {
    window.history.replaceState(null, '', '/project')
    mockedApi.mockResolvedValue({
      project: {
        upload_name: 'Project',
        upload_id: 'project',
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
    await waitFor(() => expect(screen.getAllByText(/Project/)).toHaveLength(3))
  })
})
