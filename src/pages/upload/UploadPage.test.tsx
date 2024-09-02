import {screen, waitFor} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/graphResponseModels'
import {
  importLazyComponents,
  mockedApi,
  renderWithRouteData,
} from '../../utils/test.helper'
import uploadRoute from './uploadRoute'

await importLazyComponents(uploadRoute)

vi.mock('../../utils/api')

describe('UploadPage', () => {
  it('loads and initially renders the overview', async () => {
    window.history.replaceState(null, '', '/project')
    mockedApi.mockResolvedValue({
      project: {
        upload_name: 'Project',
        upload_id: 'project',
        main_author: {
          name: 'Main Author',
        },
        coauthors: [],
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
    await waitFor(() => expect(screen.getAllByText(/Project/)).toHaveLength(2))
  })
})
