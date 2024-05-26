import {screen, waitFor} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {mockedApi, renderWithRouteData} from '../../utils/testUtils'
import entryRoute from './entryRoute'

vi.mock('../../utils/api')

it('loads and initially renders', async () => {
  window.history.replaceState(null, '', '/entryId')

  mockedApi.mockResolvedValue({
    entryId: {
      mainfile_path: 'entry.archive.json',
      archive: {
        material: {
          name: 'gold',
        },
      },
    },
  } as GraphResponse)
  await renderWithRouteData(entryRoute)
  // The name appears in page title, breadcrumb, navigation = x3f
  // The regular timeout is not enough on the CI/CD. Here the lazyLoading
  // of the entryRoute components takes too long.
  await waitFor(
    () => expect(screen.getAllByText(/entry.archive.json/)).toHaveLength(3),
    {
      timeout: 5000,
    },
  )
  expect(screen.getByText(/Go to File/)).toBeInTheDocument()
})
