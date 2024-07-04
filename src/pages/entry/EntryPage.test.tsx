import {screen, waitFor} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {
  importLazyComponents,
  mockedApi,
  renderWithRouteData,
} from '../../utils/test.helper'
import entryRoute from './entryRoute'

await importLazyComponents(entryRoute)

vi.mock('../../utils/api')

describe('EntryPage', () => {
  it('loads and initially renders', async () => {
    window.history.replaceState(null, '', '/entryId')

    mockedApi.mockResolvedValue({
      entryId: {
        mainfile_path: 'entry.archive.json',
        metadata: {
          references: [],
          datasets: [],
        },
        archive: {
          material: {
            name: 'gold',
          },
        },
      },
    } as GraphResponse)
    await renderWithRouteData(entryRoute)
    await waitFor(() =>
      expect(screen.getAllByText(/entry.archive.json/)).toHaveLength(3),
    )
    expect(screen.getByText(/Go to File/)).toBeInTheDocument()
  })
})
