import {screen} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {mockedApi, renderWithRouteData} from '../../utils/testUtils'
import {entryRoute} from './entry'

vi.mock('../../utils/api')

it('loads and initially renders', async () => {
  window.history.replaceState(null, '', '/uploads/1/entries/1')

  mockedApi.mockResolvedValue({
    uploads: {
      '1': {
        entries: {
          '1': {
            mainfile_path: 'entry.archive.json',
            archive: {
              material: {
                name: 'gold',
              },
            },
          },
        },
      },
    },
  } as GraphResponse)
  await renderWithRouteData(entryRoute)
  expect(await screen.findByText('entry.archive.json')).toBeInTheDocument()
  expect(await screen.findByText('{"name":"gold"}')).toBeInTheDocument()
})
