import {screen, waitFor} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {addDefinitions} from '../../components/archive/archive.helper'
// import {Route} from '../../components/routing/types'
import * as api from '../../utils/api'
import {
  createMatchMedia, //   importLazyComponents,
  //   renderWithRouteData,
} from '../../utils/test.helper'

// import projectsRoute from '../projects/projectsRoute'

// await importLazyComponents(projectsRoute)

const mocks = vi.hoisted(() => {
  return {
    metadata: {
      mainfile: 'entry.archive.json',
      entry_name: 'entry-name',
      references: ['http://example.com'],
    },
  }
})

describe.skip('EntryPage', () => {
  it('loads and initially renders', async () => {
    const mockedApi = vi.spyOn(api, 'graphApi')
    vi.mock('../../hooks/useApi', () => ({
      default: () => ({
        get: () => ({
          data: mocks.metadata,
        }),
      }),
    }))
    window.matchMedia = vi.fn(createMatchMedia(1200))
    window.history.replaceState(null, '', 'projects/projectId/entries/entryId')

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
    //     await renderWithRouteData(projectsRoute as unknown as Route)

    // Wait for layout to be loaded
    await waitFor(() => expect(screen.getByText(/Entry overview/)))
    expect(screen.getByText(/entry.archive.json/)).toBeInTheDocument()
  })
})
