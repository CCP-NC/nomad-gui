import {screen} from '@testing-library/react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {mockedApi, renderWithRouteData} from '../../utils/testUtils'
import entryRoute from './entryRoute'

vi.mock('../../utils/api')

it('loads and initially renders', async () => {
  window.history.replaceState(null, '', '/1')

  mockedApi.mockResolvedValue({
    '1': {
      mainfile_path: 'entry.archive.json',
      archive: {
        material: {
          name: 'gold',
        },
      },
    },
  } as GraphResponse)
  await renderWithRouteData(entryRoute)
  expect(await screen.findAllByText('entry.archive.json')).toHaveLength(2)
  expect(await screen.findByText('{"name":"gold"}')).toBeInTheDocument()
})
