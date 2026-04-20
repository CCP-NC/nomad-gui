import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {useInfo} from '../../hooks/useInfo'
import {InfoModel} from '../../models/infoModels'
import {render, screen, within} from '../../utils/test.helper'
import DistributionDetails, {
  buildCategories,
} from '../homepage/DistributionDetails'

vi.mock('../../hooks/useInfo')

function mockInfo(info?: InfoModel) {
  vi.mocked(useInfo).mockReturnValue({data: info} as ReturnType<typeof useInfo>)
}

beforeEach(() => {
  mockInfo(undefined)
})

const baseInfo: InfoModel = {
  parsers: [],
  metainfo_packages: [],
  codes: [],
  normalizers: [],
  version: '1.3.3',
  deployment: 'devel',
  oasis: true,
  plugin_packages: [
    {name: 'nomadlib'},
    {name: 'AiToolkit'},
    {name: 'Solar Cells'},
  ],
  plugin_entry_points: [
    {name: 'AI Toolkit notebooks', entry_point_type: 'app'},
    {name: 'AirApp', entry_point_type: 'app'},
    {name: 'VASP', entry_point_type: 'parser'},
    {name: 'Normalizer X', entry_point_type: 'normalizer'},
    {name: 'Action A', entry_point_type: 'action'},
    {id: 'no-name', entry_point_type: 'parser'},
    {name: 'Solar Schema', entry_point_type: 'schema'},
    {name: 'Orphan'},
  ],
}

describe('buildCategories', () => {
  it('returns an empty list when info is missing', () => {
    expect(buildCategories(undefined)).toEqual([])
  })

  it('groups plugin packages, entry points, and normalizes schema → schema_packages', () => {
    const cats = buildCategories(baseInfo)
    const byKey = Object.fromEntries(cats.map((c) => [c.key, c]))

    expect(byKey.plugin_packages.items.map((i) => i.label)).toEqual([
      'nomadlib',
      'AiToolkit',
      'Solar Cells',
    ])
    expect(byKey.apps.items.map((i) => i.label)).toEqual([
      'AI Toolkit notebooks',
      'AirApp',
    ])
    expect(byKey.parsers.items.map((i) => i.label)).toEqual([
      'VASP',
      'id:no-name',
    ])
    expect(byKey.schema_packages.items.map((i) => i.label)).toEqual([
      'Solar Schema',
    ])
    expect(byKey).not.toHaveProperty('Orphan')
  })

  it('places plugin_packages first, then other categories alphabetically', () => {
    const cats = buildCategories({
      ...baseInfo,
      plugin_entry_points: [
        {name: 'Z extra', entry_point_type: 'zeta'},
        {name: 'App 1', entry_point_type: 'app'},
        {name: 'A extra', entry_point_type: 'alpha'},
      ],
      plugin_packages: [{name: 'pkg'}],
    })
    expect(cats.map((c) => c.key)).toEqual([
      'plugin_packages',
      'alphas',
      'apps',
      'zetas',
    ])
  })
})

describe('DistributionDetails', () => {
  it('renders the version chip when collapsed', () => {
    mockInfo(baseInfo)
    render(<DistributionDetails />)
    expect(screen.getByText(/Distribution Details/)).toBeInTheDocument()
    expect(screen.getByText('version 1.3.3@oasis')).toBeInTheDocument()
  })

  it('renders fallback version when info is missing', () => {
    render(<DistributionDetails />)
    expect(screen.getByText('version unknown')).toBeInTheDocument()
  })

  it('shows tabs with counts and items for the first category when expanded', () => {
    mockInfo(baseInfo)
    render(<DistributionDetails defaultExpanded />)
    expect(
      screen.getByRole('tab', {name: /Plugin Packages 3/}),
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', {name: /Apps 2/})).toBeInTheDocument()
    expect(screen.getByRole('tab', {name: /Parsers 2/})).toBeInTheDocument()
    expect(
      screen.getByRole('tab', {name: /Schema Packages 1/}),
    ).toBeInTheDocument()

    const list = screen.getByRole('list', {name: /Plugin Packages items/})
    expect(within(list).getByText('nomadlib')).toBeInTheDocument()
    expect(within(list).getByText('AiToolkit')).toBeInTheDocument()
  })

  it('switches tabs and displays the correct category items', async () => {
    mockInfo(baseInfo)
    render(<DistributionDetails defaultExpanded />)
    await userEvent.click(screen.getByRole('tab', {name: /Apps 2/}))
    const list = screen.getByRole('list', {name: /Apps items/})
    expect(within(list).getByText('AI Toolkit notebooks')).toBeInTheDocument()
    expect(within(list).getByText('AirApp')).toBeInTheDocument()
    expect(within(list).queryByText('nomadlib')).not.toBeInTheDocument()
  })

  it('filters items using the search field', async () => {
    mockInfo(baseInfo)
    render(<DistributionDetails defaultExpanded />)
    const search = screen.getByLabelText(/Search plugins, parsers, apps/i)
    await userEvent.type(search, 'solar')
    const list = screen.getByRole('list', {name: /Plugin Packages items/})
    expect(within(list).getByText('Solar Cells')).toBeInTheDocument()
    expect(within(list).queryByText('nomadlib')).not.toBeInTheDocument()
  })

  it('shows an empty state when the search has no matches', async () => {
    mockInfo(baseInfo)
    render(<DistributionDetails defaultExpanded />)
    const search = screen.getByLabelText(/Search plugins, parsers, apps/i)
    await userEvent.type(search, 'zzz-nothing')
    expect(screen.getByText('No results found.')).toBeInTheDocument()
  })

  it('opens a details dialog when a card is clicked, and closes it', async () => {
    mockInfo(baseInfo)
    render(<DistributionDetails defaultExpanded />)
    const list = screen.getByRole('list', {name: /Plugin Packages items/})
    await userEvent.click(within(list).getByText('nomadlib'))
    expect(
      screen.getByRole('dialog', {name: /Plugin Packages/}),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: /close/i}))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders a subtitle for entry points that expose a package field', async () => {
    mockInfo({
      ...baseInfo,
      plugin_packages: undefined,
      plugin_entry_points: [
        {
          name: 'AI Toolkit notebooks',
          entry_point_type: 'app',
          plugin_package: 'workflowparsers',
        },
      ],
    })
    render(<DistributionDetails defaultExpanded />)
    await userEvent.click(screen.getByRole('tab', {name: /Apps/}))
    expect(screen.getByText('workflowparsers')).toBeInTheDocument()
  })

  it('shows a "Showing X of Y" footer reflecting the active filter', async () => {
    mockInfo(baseInfo)
    render(<DistributionDetails defaultExpanded />)
    expect(
      screen.getByText(/Showing 3 of 3 plugin packages/),
    ).toBeInTheDocument()
    await userEvent.type(
      screen.getByLabelText(/Search plugins, parsers, apps/i),
      'solar',
    )
    expect(
      screen.getByText(/Showing 1 of 3 plugin packages/),
    ).toBeInTheDocument()
  })
})
