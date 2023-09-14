import {expect, it} from 'vitest'
import {screen} from '@testing-library/react'
import {renderWithRouteData} from '../utils/testUtils'
import {entryRoute} from './entry'

it('loads and initially renders', async () => {
  window.history.replaceState(null, '', '/uploads/1/entries/1')
  // mockedApi.mockResolvedValue({
  //   uploads: {
  //     '1': {
  //       entries: {
  //         '1': {
  //           mainfile_path: 'entry.archive.json',
  //           archive: {
  //             material: {
  //               name: 'gold',
  //             },
  //           },
  //         },
  //       },
  //     },
  //   },
  // } as GraphResponse)
  renderWithRouteData(entryRoute)
  expect(await screen.findByText('entry.archive.json')).toBeInTheDocument()
  expect(await screen.findByText('{"name":"gold"}')).toBeInTheDocument()
})
