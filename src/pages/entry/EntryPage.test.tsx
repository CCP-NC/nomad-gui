import {screen, waitFor} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {addDefinitions} from '../../components/archive/archive.helper'
import {Route} from '../../components/routing/types'
import * as api from '../../utils/api'
import {
  createMatchMedia,
  importLazyComponents,
  renderWithRouteData,
} from '../../utils/test.helper'
import uploadsRoute from '../uploads/uploadsRoute'

await importLazyComponents(uploadsRoute)

const mocks = vi.hoisted(() => {
  return {
    metadata: {
      mainfile: 'entry.archive.json',
      entry_name: 'entry-name',
      references: ['http://example.com'],
    },
  }
})

describe('EntryPage', () => {
  it('loads and initially renders', async () => {
    const mockedApi = vi.spyOn(api, 'graphApi')
    vi.mock('../../hooks/useApi', () => ({
      default: () => ({
        get: () => ({
          data: mocks.metadata,
        }),
      }),
    }))
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia(1200))
    window.history.replaceState(null, '', 'uploads/uploadId/entries/entryId')

    mockedApi.mockResolvedValue({
      entries: {
        entryId: {
          entry_id: 'entryId',
          mainfile_path: 'entry.archive.json',
          metadata: {
            ...mocks.metadata,
            datasets: [],
          },
          archive: addDefinitions({
            metadata: mocks.metadata,
            data: {
              name: 'gold',
            },
          }),
        },
      },
    })
    await renderWithRouteData(uploadsRoute as unknown as Route)

    // Wait for layout to be loaded
    await waitFor(() => expect(screen.getByText(/Entry overview/)))
    expect(screen.getByText(/entry.archive.json/)).toBeInTheDocument()
  })
})
