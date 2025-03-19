import {screen, waitFor} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {addDefinitions} from '../../components/archive/archive.helper'
import {getArchive} from '../../components/archive/useArchive'
import {Route} from '../../components/routing/types'
import * as api from '../../utils/api'
import {
  createMatchMedia,
  importLazyComponents,
  renderWithRouteData,
} from '../../utils/test.helper'
import uploadsRoute from '../uploads/uploadsRoute'

await importLazyComponents(uploadsRoute)

describe('EntryPage', () => {
  it('loads and initially renders', async () => {
    const mockedApi = vi.spyOn(api, 'graphApi')
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(500))
    window.history.replaceState(null, '', 'uploads/uploadId/entries/entryId')

    const metadata = {
      entry_name: 'entry-name',
      references: ['http://example.com'],
    }

    mockedApi.mockResolvedValue({
      uploads: {
        uploadId: {
          upload_id: 'uploadId',
          entries: {
            entryId: {
              entry_id: 'entryId',
              mainfile_path: 'entry.archive.json',
              metadata: {
                ...metadata,
                datasets: [],
              },
              archive: addDefinitions({
                metadata,
                data: {
                  name: 'gold',
                },
              }),
            },
          },
        },
      },
    })
    await renderWithRouteData(uploadsRoute as unknown as Route)
    await waitFor(() =>
      expect(screen.getAllByText(/entry.archive.json/)).toHaveLength(3),
    )
    expect(screen.getByText(/Go to File/)).toBeInTheDocument()
    const archive = getArchive('entryId')
    expect(archive.archive.m_def).toMatchObject({name: 'Unknown'})
  })
})
