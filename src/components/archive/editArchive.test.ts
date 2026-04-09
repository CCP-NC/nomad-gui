import {describe, expect, it, vi} from 'vitest'

import * as metainfoUtils from '../../utils/metainfo'
import {serializeArchiveChanges} from './editArchive'

describe('serializeArchiveChanges', () => {
  it('normalizes m_def refs to backend-resolvable m_def and preserves m_def_id', () => {
    const changes = [
      {
        path: 'data/elemental_composition/2',
        action: 'upsert' as const,
        new_value: {
          m_def: {
            m_ref:
              'metainfo/nomad_material_processing.general/section_definitions/15',
            m_raw: {
              definition_id: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
            },
          },
        },
      },
    ]

    const serialized = serializeArchiveChanges(changes)
    expect(serialized).toEqual([
      {
        path: 'data/elemental_composition/2',
        action: 'upsert',
        new_value: {
          m_def: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
          m_def_id: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
        },
      },
    ])
  })

  it('resolves string m_def refs to m_def_id for backend payloads', () => {
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockReturnValue({
      m_raw: {
        definition_id: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
      },
    } as never)

    const changes = [
      {
        path: 'data/elemental_composition/2',
        action: 'upsert' as const,
        new_value: {
          m_def:
            'metainfo/nomad_material_processing.general/section_definitions/15',
          doping_level: 3000000,
        },
      },
    ]

    const serialized = serializeArchiveChanges(changes)
    expect(serialized).toEqual([
      {
        path: 'data/elemental_composition/2',
        action: 'upsert',
        new_value: {
          m_def: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
          m_def_id: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
          doping_level: 3000000,
        },
      },
    ])
  })

  it('resolves flat nomadMetainfo keys for m_def strings', () => {
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockImplementation(() => {
      throw new Error('not found')
    })
    ;(
      window as unknown as {nomadMetainfo?: Record<string, unknown>}
    ).nomadMetainfo = {
      'metainfo/nomad_material_processing.general/section_definitions/15': {
        definition_id: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
      },
    }

    const changes = [
      {
        path: 'data/elemental_composition/2',
        action: 'upsert' as const,
        new_value: {
          m_def:
            'metainfo/nomad_material_processing.general/section_definitions/15',
          element: 'Ag',
        },
      },
    ]

    const serialized = serializeArchiveChanges(changes)
    expect(serialized).toEqual([
      {
        path: 'data/elemental_composition/2',
        action: 'upsert',
        new_value: {
          m_def: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
          m_def_id: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
          element: 'Ag',
        },
      },
    ])
  })

  it('uses explicit m_def_id to normalize m_def even when m_def is unresolved', () => {
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockImplementation(() => {
      throw new Error('not found')
    })
    ;(
      window as unknown as {nomadMetainfo?: Record<string, unknown>}
    ).nomadMetainfo = {}

    const changes = [
      {
        path: 'data/elemental_composition/2',
        action: 'upsert' as const,
        new_value: {
          m_def:
            'metainfo/nomad_material_processing.general/section_definitions/15',
          m_def_id: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
          element: 'Ag',
        },
      },
    ]

    const serialized = serializeArchiveChanges(changes)
    expect(serialized).toEqual([
      {
        path: 'data/elemental_composition/2',
        action: 'upsert',
        new_value: {
          m_def: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
          m_def_id: 'nomad.datamodel.metainfo.basesections.v1.Dopant',
          element: 'Ag',
        },
      },
    ])
  })

  it('falls back to qualified name from metainfo ref and section name', () => {
    vi.spyOn(metainfoUtils, 'getSectionDefinition').mockImplementation(() => {
      throw new Error('not found')
    })
    ;(
      window as unknown as {nomadMetainfo?: Record<string, unknown>}
    ).nomadMetainfo = {}

    const changes = [
      {
        path: 'data/elemental_composition/1',
        action: 'upsert' as const,
        new_value: {
          m_def: {
            m_ref:
              'metainfo/nomad_material_processing.general/section_definitions/15',
            name: 'Dopant',
          },
          element: 'Am',
        },
      },
    ]

    const serialized = serializeArchiveChanges(changes)
    expect(serialized).toEqual([
      {
        path: 'data/elemental_composition/1',
        action: 'upsert',
        new_value: {
          m_def: 'nomad_material_processing.general.Dopant',
          element: 'Am',
        },
      },
    ])
  })
})
