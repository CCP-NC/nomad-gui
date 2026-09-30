import {screen} from '@testing-library/react'
import {afterAll, beforeEach, describe, expect, it, vi} from 'vitest'

import {
  clearFetchedMetainfoCache,
  globalMetainfo,
  quantityMDef,
  sectionMDef,
} from '../../utils/metainfo'
import {renderWithRouter} from '../../utils/test.helper'
import {JSONObject} from '../../utils/types'
import SchemaPluginPanel from './SchemaPluginPanel'
import {nomadPanelProps} from './nomadPluginPackage'

const useInfoMock = vi.fn()

vi.mock('../../hooks/useInfo', () => ({
  useInfo: () => useInfoMock(),
}))

const previousData = globalMetainfo.data

const definitions = {
  'sim.model': {
    m_def: 'nomad.metainfo.metainfo.Package',
    name: 'sim.model',
    section_definitions: [],
    plugin_package: 'sim',
  },
  'metainfo/nomad.datamodel/section_definitions/EntryData': {
    m_def: sectionMDef,
    name: 'EntryData',
    base_sections: [],
    quantities: [],
    sub_sections: [],
  },
  'metainfo/nomad.datamodel.metainfo.eln/section_definitions/ElnSample': {
    m_def: sectionMDef,
    name: 'ElnSample',
    base_sections: ['metainfo/nomad.datamodel/section_definitions/EntryData'],
    quantities: [
      {
        m_def: quantityMDef,
        name: 'name',
        type: {type_kind: 'python', type_data: 'str'},
        shape: [],
      },
      {
        m_def: quantityMDef,
        name: 'lab_id',
        type: {type_kind: 'python', type_data: 'str'},
        shape: [],
      },
    ],
    sub_sections: [],
  },
  'metainfo/sim.model/section_definitions/Simulation': {
    m_def: sectionMDef,
    name: 'Simulation',
    base_sections: ['metainfo/nomad.datamodel/section_definitions/EntryData'],
    quantities: [
      {
        m_def: quantityMDef,
        name: 'program',
        type: {type_kind: 'python', type_data: 'str'},
        shape: [],
      },
    ],
    sub_sections: [],
  },
} as unknown as JSONObject

const info = {
  plugin_packages: [
    {
      name: 'sim',
      description: 'Simulation schemas for NOMAD.',
      version: '1.2.3',
      repository: 'https://example.com/sim',
      entry_points: ['sim:schema', 'sim:parser', 'sim:app', 'sim:disabled'],
    },
  ],
  plugin_entry_points: [
    {
      id: 'sim:schema',
      entry_point_type: 'schema_package',
      name: 'SimSchema',
      description: 'The simulation schema package.',
      plugin_package: 'sim',
    },
    {
      id: 'sim:parser',
      entry_point_type: 'parser',
      name: 'parsers/sim',
      plugin_package: 'sim',
      mainfile_name_re: '.*\\.sim$',
      mainfile_mime_re: 'text/plain',
    },
    {
      id: 'sim:app',
      entry_point_type: 'app',
      name: 'SimApp',
      plugin_package: 'sim',
      app: {label: 'Simulations', path: 'simulations'},
    },
    {
      id: 'other:parser',
      entry_point_type: 'parser',
      name: 'parsers/other',
      plugin_package: 'other',
    },
  ],
}

describe('SchemaPluginPanel', () => {
  beforeEach(() => {
    globalMetainfo.data = definitions
    clearFetchedMetainfoCache()
    useInfoMock.mockReturnValue({data: info, isLoading: false})
  })

  afterAll(() => {
    globalMetainfo.data = previousData
    clearFetchedMetainfoCache()
  })

  it('shows the plugin metadata and links', async () => {
    await renderWithRouter(<SchemaPluginPanel pluginName='sim' />)

    expect(screen.getByText('v1.2.3')).toBeInTheDocument()
    expect(
      screen.getByText('Simulation schemas for NOMAD.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', {name: /repository/i})).toHaveAttribute(
      'href',
      'https://example.com/sim',
    )
    expect(
      screen.queryByRole('link', {name: /homepage/i}),
    ).not.toBeInTheDocument()
  })

  it('counts only schema packages, sections, and quantities', async () => {
    await renderWithRouter(<SchemaPluginPanel pluginName='sim' />)

    expect(screen.getByRole('heading', {name: 'Schemas'})).toBeInTheDocument()
    const chips = screen
      .getAllByText(/^\d+ /, {selector: '.MuiChip-label'})
      .map((chip) => chip.textContent)
    expect(chips).toEqual(['1 schema package', '1 section', '1 quantity'])
  })

  it('shows the schema summary while the info endpoint loads', async () => {
    useInfoMock.mockReturnValue({data: undefined, isLoading: true})
    await renderWithRouter(<SchemaPluginPanel pluginName='sim' />)

    // The schema summary comes from the local metainfo and does not wait.
    expect(screen.getByText('1 section')).toBeInTheDocument()
  })

  describe('with the hard-coded built-in packages', () => {
    const renderNomad = () =>
      renderWithRouter(<SchemaPluginPanel {...nomadPanelProps} />)

    it('describes the built-in schemas and links the repository', async () => {
      await renderNomad()

      expect(screen.getByText('built-in')).toBeInTheDocument()
      expect(screen.getByText(/part of NOMAD itself/)).toBeInTheDocument()
      const repository = screen.getByRole('link', {name: /repository/i})
      expect(repository).toHaveAttribute(
        'href',
        'https://github.com/FAIRmat-NFDI/nomad',
      )
      expect(repository).toHaveAttribute('target', '_blank')
      expect(
        screen.queryByRole('link', {name: /documentation/i}),
      ).not.toBeInTheDocument()
    })

    it('summarizes only the nomad packages', async () => {
      await renderNomad()

      expect(screen.getByText('2 schema packages')).toBeInTheDocument()
      expect(screen.getByText('2 sections')).toBeInTheDocument()
      expect(screen.getByText('2 quantities')).toBeInTheDocument()
    })
  })
})
