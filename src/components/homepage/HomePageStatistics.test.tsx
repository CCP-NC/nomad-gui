import userEvent from '@testing-library/user-event'
import {expect, it} from 'vitest'

import {InfoModel} from '../../models/infoModels'
import {render, screen} from '../../utils/test.helper'
import {HomePageStatistics} from './HomePageStatistics'

const tooltipText =
  'Statistics are generated on a fixed schedule and will appear after the next run.'

it('shows the unavailable-stat tooltip when hovering its caption', async () => {
  render(<HomePageStatistics isLoading={false} />)

  await userEvent.hover(screen.getAllByText('Not calculated yet')[0])

  expect(await screen.findByRole('tooltip')).toHaveTextContent(tooltipText)
})

it('keeps available values, including zero, visible', () => {
  const data: InfoModel = {
    parsers: [],
    metainfo_packages: [],
    codes: [],
    normalizers: [],
    version: '1.0.0',
    deployment: 'test',
    oasis: true,
    statistics: {n_uploads: 0, n_entries: 12},
    plugin_packages: [],
  }

  render(<HomePageStatistics data={data} isLoading={false} />)

  expect(screen.getAllByText('0')).toHaveLength(2)
  expect(screen.queryByText('Not calculated yet')).not.toBeInTheDocument()
})
