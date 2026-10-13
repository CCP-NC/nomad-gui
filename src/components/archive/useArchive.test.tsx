import {act, renderHook} from '@testing-library/react'
import {vi} from 'vitest'

import {ArchiveChangeAction} from '../../models/entryEditRequestModels'
import {MSectionRequest} from '../../models/graphRequestModels'
import {MDefResponse, MSectionResponse} from '../../models/graphResponseModels'
import * as useEntry from '../../pages/entry/EntryContext'
import {
  Section,
  quantityMDef,
  resolveGraphResponseMDefs,
  sectionMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {assert} from '../../utils/utils'
import {addDefinitions, mockArchive, removeDefinitions} from './archive.helper'
import useArchive, {
  Archive,
  allArchives,
  getDefinition,
  getSectionDefinition,
  mergePreservingRicherFields,
  mergeSourceValue,
  useArchiveChanges,
  useArchiveProperty,
  useChangedArchives,
} from './useArchive'

const mDefRequest = {
  m_request: {
    directive: 'plain',
  },
}

const archiveRequest = {
  m_request: {
    directive: 'plain',
    include_definition: 'both',
    depth: 2, // With depth 1 we will not get lists loaded
  },
  m_def: mDefRequest,
} as MSectionRequest

afterEach(() => {
  allArchives.clear()
})

describe('useArchive', () => {
  describe('Archive', () => {
    let archive: Archive

    beforeEach(() => {
      archive = new Archive()
    })

    // TODO tests about changing repeating sections as a whole. Currently
    // there is only a test for adding or removing the whole list. But
    // nothing about adding a sub-section, removing one, etc.
    it.each([
      // quantities
      ['adding a Quantity', {}, {q: '*'}, {q: 1}, {q: 1}, [['q', 1]]],
      ['removing a Quantity', {q: 1}, {q: '*'}, {}, {}, [['q', undefined]]],
      ['removing a non existing Quantity', {}, {q: '*'}, {}, {}, []],
      ['updating a Quantity', {q: 1}, {q: '*'}, {q: 2}, {q: 2}, [['q', 2]]],
      ['ignoring a Quantity', {q: 1}, {}, {}, {q: 1}, []],
      // sub sections
      ['adding a SubSection', {}, {s: '*'}, {s: {}}, {s: {}}, [['s', {}]]],
      ['removing a SubSection', {s: {}}, {s: '*'}, {}, {}, [['s', undefined]]],
      ['removing a non existing SubSection', {}, {s: '*'}, {}, {}, []],
      ['updating a SubSection', {s: {}}, {s: '*'}, {s: {}}, {s: {}}, []],
      ['ignoring a SubSection', {s: {}}, {}, {}, {s: {}}, []],
      // repeating sub sections as a whole
      [
        'adding a repeating SubSection',
        {},
        {r: '*'},
        {r: [{}]},
        {r: [{}]},
        [['r', [{}]]],
      ],
      [
        'adding to an existing repeating SubSection',
        {r: []},
        {r: '*'},
        {r: [{}]},
        {r: [{}]},
        [['r', [{}]]],
      ],
      [
        'removing a repeating SubSection',
        {r: [{}]},
        {r: '*'},
        {},
        {},
        [['r', undefined]],
      ],
      [
        'removing from an existing repeating SubSection',
        {r: [{}]},
        {r: '*'},
        {r: []},
        {r: []},
        [['r', []]],
      ],
      [
        'updating an existing repeating SubSection',
        {r: [{q: 1}]},
        {r: '*'},
        {r: [{q: 2}]},
        {r: [{q: 2}]},
        [['r', [{q: 2}]]],
      ],
      [
        'updating and closing hole in a repeating SubSection',
        {r: [undefined, {q: 2}]},
        {r: '*'},
        {r: [{q: 1}, {q: 2}]},
        {r: [{q: 1}, {q: 2}]},
        [['r', [{q: 1}, {q: 2}]]],
      ],
      [
        'indirectly updating and closing hole in a repeating SubSection',
        {r: [undefined, {q: 2}]},
        {r: {q: '*'}},
        {r: [{q: 1}, {q: 2}]},
        {r: [{q: 1}, {q: 2}]},
        [
          ['r', [{q: 1}, {q: 2}]],
          ['r/0/q', 1],
          ['r/1/q', 2],
        ],
      ],
      [
        'updating an existing repeating SubSection recursively',
        {r: [{q: 1}]},
        {r: {q: '*'}},
        {r: [{q: 2}]},
        {r: [{q: 2}]},
        [['r/0/q', 2]],
      ],
      ['ignoring a repeating SubSection', {r: [{}]}, {}, {}, {r: [{}]}, []],
      // a sub section in a repeating sub section
      [
        'index adding to a repeating SubSection',
        {},
        {'r[0]': '*'},
        {r: [{}]},
        {r: [{}]},
        [['r', [{}]]],
      ],
      [
        'index adding to a repeating SubSection with a whole',
        {},
        {'r[1]': '*'},
        {r: [null, {}]},
        {r: [undefined, {}]},
        [['r', [undefined, {}]]],
      ],
      [
        'index adding to an existing repeating SubSection',
        {r: [{q: 1}]},
        {'r[1]': '*'},
        {r: [null, {q: 2}]},
        {r: [{q: 1}, {q: 2}]},
        [['r/1', {q: 2}]],
      ],
      [
        'index removing from a repeating SubSection',
        {r: [{}]},
        {'r[0]': '*'},
        {},
        {r: []},
        [['r', undefined]],
      ],
      [
        'index removing from a non existing repeating SubSection',
        {},
        {'r[0]': '*'},
        {},
        {},
        [],
      ],
      [
        'index removing from a repeating SubSection a Section that does not exist',
        {r: []},
        {'r[0]': '*'},
        {},
        {r: []},
        [],
      ],
      [
        'index updating in a repeating SubSection',
        {r: [{q: 1}]},
        {'r[0]': '*'},
        {r: [{q: 2}]},
        {r: [{q: 2}]},
        [['r/0', {q: 2}]],
      ],
      [
        'index updating a missing section in a repeating SubSection',
        {r: [undefined, undefined, {q: 2}]},
        {'r[1]': '*'},
        {r: [null, {q: 1}]},
        {r: [undefined, {q: 1}, {q: 2}]},
        [['r/1', {q: 1}]],
      ],
      [
        'index updating a missing section in a repeating SubSection recursively',
        {r: [undefined, undefined, {q: 2}]},
        {'r[1]': {q: '*'}},
        {r: [null, {q: 1}]},
        {r: [undefined, {q: 1}, {q: 2}]},
        [
          ['r/1', {q: 1}],
          ['r/1/q', 1],
        ],
      ],
      [
        'index updating in a repeating SubSection recursively',
        {r: [{q: 1}]},
        {'r[0]': {q: '*'}},
        {r: [{q: 2}]},
        {r: [{q: 2}]},
        [['r/0/q', 2]],
      ],
      [
        'ignoring a SubSection in a repeating SubSection',
        {r: [{}]},
        {},
        {},
        {r: [{}]},
        [],
      ],
      // recurse into sub sections
      [
        'adding a Quantity in a SubSection',
        {s: {}},
        {s: {q: '*'}},
        {s: {q: 1}},
        {s: {q: 1}},
        [['s/q', 1]],
      ],
      [
        'adding a Quantity in a repeated SubSection',
        {s: [{}]},
        {'s[0]': {q: '*'}},
        {s: [{q: 1}]},
        {s: [{q: 1}]},
        [['s/0/q', 1]],
      ],
      // regression tests for data loss during navigation
      [
        'not touching repeating SubSection items when the key is not requested',
        {r: [{m_def: {name: 'R'}, q: 1, label: 'rich'}]},
        {},
        {r: [{}]},
        {r: [{q: 1, label: 'rich'}]},
        [],
      ],
      [
        'preserving entire array when response is empty for implicit wildcard expansion update',
        {r: [{m_def: {name: 'R'}, q: 1}]},
        {},
        {r: []},
        {r: [{q: 1}]},
        [],
      ],
      [
        'not touching repeating SubSection list when the key is not requested',
        {
          r: [
            {m_def: {name: 'R'}, q: 1},
            {m_def: {name: 'R'}, q: 2},
          ],
        },
        {},
        {r: [{m_def: {name: 'R'}, q: 3}]},
        {r: [{q: 1}, {q: 2}]},
        [],
      ],
      [
        'clearing stale list items for explicit wildcard requests',
        {
          r: [
            {m_def: {name: 'R'}, q: 1},
            {m_def: {name: 'R'}, q: 2},
          ],
        },
        {r: '*'},
        {r: [{m_def: {name: 'R'}, q: 3}]},
        {r: [{q: 3}]},
        [['r', [{q: 3}]]],
      ],
    ])(
      'updates when %s',
      (
        description,
        initialArchive: MSectionResponse,
        request: MSectionRequest,
        response: MSectionResponse,
        expectedArchive,
        expectedUpdates,
      ) => {
        Object.assign(request, {
          ...archiveRequest,
        })
        assert(request.m_request)
        request.m_request.exclude = ['*']

        // add definitions to make the function work
        addDefinitions(response, {q: 1, s: {}, r: []})

        archive.archive = initialArchive
        archive.startUpdate(request)
        const {changes} = archive.commitUpdate(response, {})
        expect(archive.archive.m_def).not.toBeUndefined()

        // remove definitions to make the comparison simpler
        removeDefinitions(archive.archive as JSONObject)
        removeDefinitions(changes as unknown as JSONObject)

        expect(archive.archive).toEqual(expectedArchive)
        expect(changes).toEqual(expectedUpdates)
      },
    )

    it('merges cyclic subsection payloads without recursion overflow', () => {
      const existing = {label: 'existing'} as Record<string, unknown>
      existing.self = existing
      existing.child = {keep: true}
      ;(existing.child as Record<string, unknown>).self = existing.child

      const incoming = {label: 'incoming', value: 1} as Record<string, unknown>
      incoming.self = incoming
      incoming.child = {replace: true}
      ;(incoming.child as Record<string, unknown>).self = incoming.child

      const merged = mergePreservingRicherFields(existing, incoming) as Record<
        string,
        unknown
      >
      const mergedChild = merged.child as Record<string, unknown>

      expect(merged.label).toBe('incoming')
      expect(merged.value).toBe(1)
      expect(mergedChild.keep).toBe(true)
      expect(mergedChild.replace).toBe(true)
      expect(merged.self).toBe(merged)
      expect(mergedChild.self).toBe(mergedChild)
    })

    it('preserves sibling energy values when an indexed parent response is sparse', () => {
      // Graph responses can contain partial definitions, so the fixture only
      // supplies the fields used by the archive merge.
      const sectionDef = (
        name: string,
        all_properties: Record<string, unknown>,
      ) => ({name, all_properties}) as unknown as Section
      const energyEntryDef = sectionDef('EnergyEntry', {})
      const energyDef = sectionDef('Energy', {
        total: {name: 'total', m_def: subSectionMDef, repeats: false},
        free: {name: 'free', m_def: subSectionMDef, repeats: false},
        total_t0: {name: 'total_t0', m_def: subSectionMDef, repeats: false},
      })
      const scfDef = sectionDef('ScfIteration', {
        energy: {name: 'energy', m_def: subSectionMDef, repeats: false},
      })
      const calculationDef = sectionDef('Calculation', {
        scf_iteration: {
          name: 'scf_iteration',
          m_def: subSectionMDef,
          repeats: true,
        },
      })
      const runDef = sectionDef('Run', {
        // A partial graph definition can leave this property unresolved.
        calculation: {name: 'calculation', m_def: 'partial'},
      })
      const rootDef = sectionDef('EntryArchive', {
        run: {name: 'run', m_def: subSectionMDef, repeats: true},
      })
      const energy = (totalValue?: number, totalT0Value?: number) => ({
        m_def: energyDef as MDefResponse,
        total: {
          m_def: energyEntryDef as MDefResponse,
          ...(totalValue !== undefined && {value: totalValue}),
        },
        free: {m_def: energyEntryDef as MDefResponse, value: 2},
        total_t0: {
          m_def: energyEntryDef as MDefResponse,
          ...(totalT0Value !== undefined && {value: totalT0Value}),
        },
      })
      const makeArchive = (totalValue?: number, totalT0Value?: number) => ({
        m_def: rootDef as MDefResponse,
        run: [
          {
            m_def: runDef as MDefResponse,
            calculation: [
              undefined,
              undefined,
              undefined,
              {
                m_def: calculationDef as MDefResponse,
                scf_iteration: [
                  undefined,
                  undefined,
                  undefined,
                  {
                    m_def: scfDef as MDefResponse,
                    energy: energy(totalValue, totalT0Value),
                  },
                ],
              },
            ],
          },
        ],
      })

      archive.archive = makeArchive(1, 3)
      const request = {
        'run[0]': {
          'calculation[3]': {
            'scf_iteration[3]': {
              energy: {free: {m_request: {directive: 'plain'}}},
            },
          },
        },
      } as MSectionRequest
      archive.startUpdate(request)
      archive.commitUpdate(makeArchive() as MSectionResponse, {})

      const cachedEnergy = archive.getValue(
        'run/0/calculation/3/scf_iteration/3/energy',
      ) as MSectionResponse
      expect((cachedEnergy.total as MSectionResponse).value).toBe(1)
      expect((cachedEnergy.free as MSectionResponse).value).toBe(2)
      expect((cachedEnergy.total_t0 as MSectionResponse).value).toBe(3)
    })

    it.each([true, false])(
      'preserves an unresolved quantity when the raw response contains an internal reference (metadata: %s)',
      (withPropertyDefinition) => {
        const childSystems = {
          m_def: quantityMDef,
          m_type: 'quantity',
          name: 'child_systems',
          type: {type_kind: 'python', type_data: 'str'},
          shape: ['*'],
        }
        const definition = {
          name: 'TopologyNode',
          all_properties: {child_systems: childSystems},
        } as unknown as MDefResponse
        const mDef = withPropertyDefinition
          ? definition
          : ({name: 'TopologyNode'} as MDefResponse)

        archive.archive = {
          m_def: mDef,
          child_systems: ['child'],
        }
        archive.startUpdate({child_systems: '*'})
        archive.commitUpdate(
          {
            m_def: mDef,
            child_systems: {},
          },
          {},
          {
            m_def: mDef,
            child_systems: '__INTERNAL__:#/child_systems',
          },
        )

        expect(archive.archive.child_systems).toEqual(['child'])
      },
    )

    it('does not create a cache value for an unresolved quantity', () => {
      const mDef = {name: 'TopologyNode'} as MDefResponse
      archive.archive = {m_def: mDef}
      archive.startUpdate({child_systems: '*'})
      archive.commitUpdate(
        {m_def: mDef, child_systems: {}},
        {},
        {
          m_def: mDef,
          child_systems: '__INTERNAL__:#/child_systems',
        },
      )

      expect(archive.archive).not.toHaveProperty('child_systems')
    })

    it('accepts a genuine empty object after an existing array value', () => {
      const mDef = {name: 'FlexibleData'} as MDefResponse
      archive.archive = {m_def: mDef, json_value: [1, 2]}
      archive.startUpdate({json_value: '*'})
      archive.commitUpdate(
        {m_def: mDef, json_value: {}},
        {},
        {m_def: mDef, json_value: {}},
      )

      expect(archive.archive.json_value).toEqual({})
    })

    it('preserves existing data when merging with undefined incoming', () => {
      const existing = {q: 1, s: {depth: 'rich'}}
      const incoming = undefined
      expect(mergePreservingRicherFields(existing, incoming)).toBe(existing)

      const existingArray = [{q: 1}, {q: 2}]
      const incomingArray = [{q: 1}]
      // When merging arrays, if incoming is shorter, the missing elements should be preserved
      const merged = mergePreservingRicherFields(
        existingArray,
        incomingArray,
      ) as unknown[]
      expect(merged).toHaveLength(2)
      expect(merged[0]).toEqual({q: 1})
      expect(merged[1]).toEqual({q: 2})

      const unresolvedMerge = mergePreservingRicherFields(
        existingArray,
        {},
        '__INTERNAL__:#/items',
      )
      expect(unresolvedMerge).toBe(existingArray)

      const unresolvedNestedMerge = mergePreservingRicherFields(
        {},
        {items: {}},
        {items: '__INTERNAL__:#/items'},
      ) as Record<string, unknown>
      expect(unresolvedNestedMerge).not.toHaveProperty('items')
    })

    it('preserves existing data when merging with nested arrays', () => {
      const existing = {
        run: [
          {
            calculations: [{a: 3}, {b: 4}, {c: 5}],
          },
        ],
      }
      type InputType = typeof existing
      const incomming: InputType = {
        run: [
          {
            calculations: [],
          },
        ],
      }
      const merged = mergePreservingRicherFields(
        existing,
        incomming,
      ) as InputType
      expect(merged.run[0].calculations).toEqual(existing.run[0].calculations)
    })

    it('handles missing m_def.all_properties gracefully during wildcard expansion', () => {
      const archive = new Archive()
      archive.archive = {
        m_def: {name: 'EntryArchive'} as MDefResponse,
        data: {
          m_def: {name: 'DataSection'} as MDefResponse, // missing all_properties
          figures: [{label: 'fig1'}],
        },
      }
      const request = {data: '*'}
      const response = {
        m_def: {name: 'EntryArchive'} as MDefResponse,
        data: {
          m_def: {name: 'DataSection'} as MDefResponse,
          figures: [], // shallower response
        },
      }

      archive.startUpdate(request)
      // This should not crash even if all_properties is missing
      archive.commitUpdate(response, {})

      // Should preserve the figures due to our new logic
      interface MockData {
        data: {
          figures: {label: string}[]
        }
      }
      const archiveData = archive.archive as unknown as MockData
      expect(archiveData.data.figures).toHaveLength(1)
      expect(archiveData.data.figures[0].label).toBe('fig1')
    })

    it('clears explicitly requested missing keys and preserves non-requested ones', () => {
      const archive = new Archive()
      archive.archive = {
        m_def: {name: 'EntryArchive'} as MDefResponse,
        q: 1,
        s: {keep: 'yes'},
      }
      archive.startUpdate({q: '*'})
      archive.commitUpdate(
        {
          m_def: {name: 'EntryArchive'} as MDefResponse,
        },
        {},
      )

      const archiveData = archive.archive as unknown as {
        q?: number
        s?: {keep: string}
      }
      expect(archiveData.q).toBeUndefined()
      expect(archiveData.s).toEqual({keep: 'yes'})
    })
  })

  const renderCounter = vi.fn()
  function useArchiveWithRenderCounter(path: string) {
    renderCounter()
    return useArchiveProperty(path)
  }

  let archive: Archive

  beforeEach(() => {
    archive = mockArchive()
    archive.loading = false
    renderCounter.mockClear()
  })

  it('registers a new archive', () => {
    vi.spyOn(useEntry, 'default').mockReturnValue({
      index: {
        entry_id: 'otherEntryId',
      },
    } as unknown as useEntry.EntryContextProps)
    renderHook(() => useArchiveProperty('q'))
    expect(allArchives.has('otherEntryId')).toBe(true)
  })

  it('removes element when unmounted', () => {
    const {unmount} = renderHook(() => useArchiveProperty('q'))
    expect(archive.elements.map.get('q')?.length).toBe(1)
    act(() => unmount())
    expect(archive.elements.map.get('q')?.length).toBe(0)
  })

  it('re-renders on update', () => {
    const {result} = renderHook(() => useArchiveWithRenderCounter('q'))
    expect(result.current.value).toEqual(undefined)
    act(() => {
      archive.startUpdate({q: '*'})
      archive.commitUpdate(addDefinitions({q: 1}), {})
    })
    expect(result.current.value).toEqual(1)
    expect(renderCounter).toHaveBeenCalledTimes(2)
  })

  it('does not re-render if something else updates', () => {
    const {result} = renderHook(() => useArchiveWithRenderCounter('q'))
    expect(result.current.value).toEqual(undefined)
    act(() => {
      archive.startUpdate({s: '*'})
      archive.commitUpdate(addDefinitions({s: {}}), {})
    })
    expect(result.current.value).toEqual(undefined)
    expect(renderCounter).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['root section', 'q', 1, {}, {q: 1}],
    ['sub section', 's/q', 1, {s: {}}, {s: {q: 1}}],
  ])(
    're-renders if it submits change to %s',
    (descriptions, path, value, initialArchive, expectedArchive) => {
      archive.archive = initialArchive
      const {result} = renderHook(() => useArchiveWithRenderCounter(path))
      expect(result.current.value).toEqual(undefined)
      act(() => result.current.change('upsert', value))
      expect(result.current.value).toEqual(value)
      expect(archive).toBeDefined()
      expect(archive.archive).toEqual(expectedArchive)
      expect(renderCounter).toHaveBeenCalledTimes(2)
    },
  )

  it('re-renders all components listening to the same element', () => {
    const {result: result1} = renderHook(() => useArchiveWithRenderCounter('q'))
    const {result: result2} = renderHook(() => useArchiveWithRenderCounter('q'))

    act(() => result1.current.change('upsert', 1))
    expect(result1.current.value).toEqual(1)
    expect(result2.current.value).toEqual(1)
    expect(renderCounter).toHaveBeenCalledTimes(4)
  })

  it.each([
    ['local graph api refs', '/uploads/1/entries/1/archive/data', 'test1'],
    ['upload graph api refs', '/uploads/2/entries/3/archive/data', 'test3'],
    ['local archive refs', '#/data', 'test1'],
    ['local archive refs wo slash', '#data', 'test1'],
    ['upload archive refs', '../upload/archive/2#/data', 'test2'],
    ['uploads archive refs', '../uploads/2/archive/3#/data', 'test3'],
  ])(
    'allows to resolve %s in the archive',
    (description, refString, targetValue) => {
      vi.spyOn(useEntry, 'default').mockReturnValue({
        index: {
          entry_id: '1',
          upload_id: '1',
        },
      } as unknown as useEntry.EntryContextProps)
      const {result, rerender} = renderHook(() => useArchive())
      const archive = result.current
      archive.startUpdate({data: {ref: '*'}})
      archive.commitUpdate(addDefinitions({data: {ref: refString}}), {
        uploads: {
          1: {
            entries: {
              1: {archive: addDefinitions({data: {q: 'test1'}})},
              2: {archive: addDefinitions({data: {q: 'test2'}})},
            },
          },
          2: {entries: {3: {archive: addDefinitions({data: {q: 'test3'}})}}},
        },
      })
      rerender(() => useArchive())
      const typedArchive = result.current.archive as {data: {ref: string}}
      expect(typedArchive.data.ref).toEqual(refString)
      expect(result.current.resolveRef(typedArchive.data.ref)).toMatchObject({
        q: targetValue,
      })
    },
  )

  it.each([
    ['quantity set', {q: '*'}, {q: 1}, 'q', 'upsert', 2],
    ['nested quantity set', {s: {q: '*'}}, {s: {q: 1}}, 's/q', 'upsert', 2],
    [
      'repeated nested quantity set',
      {s: [{q: '*'}]},
      {s: [{q: 1}]},
      's/0/q',
      'upsert',
      2,
    ],
    [
      'repeated nested quantity set unnormalized',
      {s: [{q: '*'}]},
      {s: [{q: 1}]},
      's[0]/q',
      'upsert',
      2,
    ],
    ['sub-section replace', {s: '*'}, {s: {q: 1}}, 's', 'upsert', {q: 2}],
    [
      'repeated sub-section replace implicit',
      {s: '*'},
      {s: [{q: 1}]},
      's',
      'upsert',
      [{q: 2}],
    ],
    [
      'repeated sub-section implicit add',
      {s: '*'},
      {s: [{q: 1}]},
      's',
      'upsert',
      [{q: 1}, {q: 2}],
    ],
    [
      'repeated sub-section implicit remove',
      {s: '*'},
      {s: [{q: 1}, {q: 2}]},
      's',
      'upsert',
      [{q: 1}],
    ],
    [
      'repeated sub-section explicit replace',
      {s: '*'},
      {s: [{q: 1}]},
      's/0',
      'upsert',
      {q: 2},
    ],
    [
      'repeated sub-section explicit add',
      {s: '*'},
      {s: [{q: 1}]},
      's/1',
      'upsert',
      {q: 2},
    ],
    [
      'repeated sub-section explicit remove',
      {s: '*'},
      {s: [{q: 1}, {q: 2}]},
      's/1',
      'remove',
      undefined,
    ],
  ])(
    'does undo/redo %s',
    (description, request, response, path, action, value) => {
      const dispatch = vi.fn()
      const changeListener = vi.fn()
      const {result} = renderHook(() => useArchive())
      act(() => {
        archive.startUpdate(request)
        archive.commitUpdate(addDefinitions(response), {})
      })
      const oldValue = result.current.getValue(path)
      act(() => {
        archive.registerElement(path, dispatch)
        archive.registerChangeListener(changeListener)
        archive.submitElementChange(path, action as 'upsert' | 'remove', value)
      })
      expect(result.current.getValue(path)).toBe(value)
      expect(dispatch).toHaveBeenCalledTimes(1)
      expect(changeListener).toHaveBeenCalledTimes(1)
      expect(result.current.changeStack).toHaveLength(1)

      act(() => result.current.undo())
      expect(result.current.changeStack).toHaveLength(0)
      expect(result.current.getValue(path)).toBe(oldValue)
      expect(dispatch).toHaveBeenCalledTimes(2)
      expect(changeListener).toHaveBeenCalledTimes(2)

      act(() => result.current.redo())
      expect(result.current.changeStack).toHaveLength(1)
      expect(result.current.getValue(path)).toBe(value)
      expect(dispatch).toHaveBeenCalledTimes(3)
      expect(changeListener).toHaveBeenCalledTimes(3)
    },
  )
})

describe('useArchiveProperty', () => {
  beforeEach(() => {
    mockArchive({
      data: addDefinitions({
        quantity: 'test_value',
        sub_section: {
          quantity: 'test_value',
          nested_sub_section: {quantity: 'test_value'},
        },
        repeating_sub_section: [{quantity: 'test_value'}],
      }),
    })
  })

  it.each([
    'quantity',
    'sub_section/quantity',
    'repeating_sub_section/0/quantity',
    'repeating_sub_section:0/quantity',
    'repeating_sub_section[0]/quantity',
    'sub_section/nested_sub_section/quantity',
    'sub_section',
    'sub_section/nested_sub_section',
  ])('returns the value of %s', (path) => {
    const {result} = renderHook(() => useArchiveProperty(path))
    if (path.endsWith('quantity')) {
      expect(result.current.value).toEqual('test_value')
    } else {
      expect(result.current.value).toHaveProperty('quantity')
      expect(result.current.value).toMatchObject({quantity: 'test_value'})
    }
  })

  it('returns value of empty path', () => {
    const {result} = renderHook(() => useArchiveProperty(''))
    expect(result.current.value).toMatchObject({quantity: 'test_value'})
  })

  it('unwraps non-variadic full-storage values and preserves variadic maps', () => {
    const data = addDefinitions({
      direct_unit: {
        m_value: 'eV',
        m_attributes: {nx_path: '/data/energy'},
      },
      regular_value: {
        regular_value: {
          m_value: 12,
          m_attributes: {nx_path: '/data/value'},
        },
      },
      nexus_units: {
        m_def: {name: 'AXISNAME___units'},
        energy___units: {
          m_value: 'eV',
          m_attributes: {nx_path: '/data/energy'},
        },
      },
      nexus_names: {
        m_def: {name: 'AXISNAME__name'},
        cycle0_scan0__name: {m_value: 'cycle0_scan0'},
        energy__name: {m_value: 'energy'},
      },
    })
    mockArchive({data})

    const {result} = renderHook(() => useArchive())
    expect(result.current.getValue('direct_unit')).toEqual('eV')
    expect(result.current.getValue('regular_value')).toEqual(12)
    expect(result.current.getValue('nexus_units')).toMatchObject({
      energy___units: {
        m_value: 'eV',
        m_attributes: {nx_path: '/data/energy'},
      },
    })
    expect(result.current.getValue('nexus_names')).toMatchObject({
      cycle0_scan0__name: {m_value: 'cycle0_scan0'},
      energy__name: {m_value: 'energy'},
    })
  })

  it('preserves sections containing full-storage quantity wrappers', () => {
    mockArchive({
      data: addDefinitions({
        measurement: {
          energy: {
            m_value: 12,
            m_attributes: {unit: 'eV'},
          },
          label: {
            m_value: 'sample',
          },
        },
      }),
    })

    const {result} = renderHook(() => useArchive())
    expect(result.current.getValue('measurement')).toMatchObject({
      energy: {
        m_value: 12,
        m_attributes: {unit: 'eV'},
      },
      label: {
        m_value: 'sample',
      },
    })
  })

  it.each([
    'quantity',
    'sub_section/quantity',
    'repeating_sub_section/0/quantity',
    'sub_section/nested_sub_section/quantity',
    'sub_section',
    'repeating_sub_section/0',
    'repeating_sub_section',
    'sub_section/nested_sub_section',
  ])('returns the definition of %s', (path) => {
    const {result} = renderHook(() => useArchiveProperty(path))
    const propertyDefinition = result.current.getDefinition()
    expect(propertyDefinition).not.toBeUndefined()
    const expectedName = /^\d+$/.test(path.split('/').pop() as string)
      ? path.split('/').slice(-2, -1)[0]
      : path.split('/').pop()
    expect(propertyDefinition?.name).toEqual(expectedName)
  })

  it('prefers the runtime subsection m_def for polymorphic subsection quantities', () => {
    mockArchive({
      data: {
        m_def: {
          name: 'EntryArchive',
          all_properties: {
            data: {
              m_def: subSectionMDef,
              name: 'data',
              repeats: false,
              sub_section: {
                name: 'EntryData',
                all_properties: {},
              },
            },
          },
        } as unknown as Section,
        data: {
          m_def: {
            name: 'ELNSample',
            all_properties: {
              name: {
                m_def: quantityMDef,
                name: 'name',
                type: {type_kind: 'python', type_data: 'str'},
                shape: [],
              },
            },
          } as unknown as Section,
          name: 'sample',
        },
      },
    })

    const {result} = renderHook(() => useArchiveProperty('data/name'))
    const propertyDefinition = result.current.getDefinition()
    expect(propertyDefinition?.name).toEqual('name')
  })

  it('returns the definition of empty path', () => {
    const {result} = renderHook(() => useArchiveProperty(''))
    const propertyDefinition = result.current.getDefinition()
    expect(propertyDefinition).toBeUndefined()
  })

  it.each([
    'quantity',
    'sub_section/quantity',
    'repeating_sub_section/0/quantity',
    'sub_section/nested_sub_section/quantity',
  ])('allows to change %s', (path) => {
    const {result, rerender} = renderHook(() => useArchiveProperty(path))
    act(() => result.current.change('upsert', 'new_value'))
    rerender()
    expect(result.current.value).toEqual('new_value')
  })

  it.each([
    ['add sub section', 'sub_section', 'upsert', {}, undefined],
    ['remove sub section', 'sub_section', 'remove', undefined, undefined],
    ['add repeated sub section', 'repeated_sub_section', 'upsert', [{}], 0],
    ['remove repeated sub section', 'repeated_sub_section', 'remove', [], 0],
  ])('allows to %s', (description, path, action, newValue, index) => {
    const {result, rerender} = renderHook(() => useArchiveProperty(path))
    act(() =>
      result.current.change(action as ArchiveChangeAction, newValue, index),
    )
    rerender()
    expect(result.current.value).toEqual(newValue)
  })

  it('accumulates the latest change', () => {
    const {result, rerender} = renderHook(() => useArchiveProperty('quantity'))
    act(() => result.current.change('upsert', 'newValue'))
    rerender()
    act(() => result.current.change('upsert', 'nextValue'))
    rerender()
    expect(result.current.value).toEqual('nextValue')

    const {result: useArchiveResult} = renderHook(() => useArchive())
    expect(useArchiveResult.current.changeStack.length).toEqual(1)
  })

  it('does not accumulate unrelated changes', () => {
    const {result, rerender} = renderHook(() => useArchiveProperty('quantity'))
    act(() => result.current.change('upsert', 'newValue'))
    rerender()
    act(() => result.current.change('remove', undefined))
    rerender()
    expect(result.current.value).toEqual(undefined)

    const {result: useArchiveResult} = renderHook(() => useArchive())
    expect(useArchiveResult.current.changeStack.length).toEqual(2)
  })

  it('allows to resolve references in the archive', () => {
    vi.spyOn(useEntry, 'default').mockReturnValue({
      index: {
        entry_id: 'otherEntryId',
      },
    } as unknown as useEntry.EntryContextProps)
    const {result} = renderHook(() => useArchive())
    const archive = result.current

    archive.startUpdate({data: {ref: '*'}})
    archive.commitUpdate(
      addDefinitions({data: {ref: '/uploads/1/entries/1/archive/data'}}),
      {
        uploads: {
          1: {entries: {1: {archive: addDefinitions({data: {q: 'test'}})}}},
        },
      },
    )

    const {
      result: {
        current: {value, resolveRef},
      },
    } = renderHook(() => useArchiveProperty('data/ref'))
    expect(value).toEqual('/uploads/1/entries/1/archive/data')
    expect(resolveRef(value as string)).toMatchObject({q: 'test'})
  })
})

describe('useArchiveChanges', () => {
  let archive: Archive
  beforeEach(() => {
    archive = mockArchive({
      data: addDefinitions({
        quantity: 'test_value',
      }),
    })
  })

  it('has submitted changes', () => {
    const {result} = renderHook(() => useArchiveChanges())
    act(() => archive.submitElementChange('quantity', 'upsert', 'new_value'))
    expect(result.current.changeStack.length).toBe(1)
  })

  it('clears changes', () => {
    const {result} = renderHook(() => useArchiveChanges())
    act(() => archive.submitElementChange('quantity', 'upsert', 'new_value'))
    expect(result.current.changeStack.length).toBe(1)
    act(() => result.current.clearChangeStack())
    expect(result.current.changeStack.length).toBe(0)
  })
})

describe('useChangedArchives', () => {
  it('returns empty list with no archives', () => {
    const {result} = renderHook(() => useChangedArchives())
    expect(result.current).toHaveLength(0)
  })

  it('returns empty list with no changes', () => {
    vi.spyOn(useEntry, 'default').mockReturnValue({
      index: {
        entry_id: 'entryId',
      },
    } as unknown as useEntry.EntryContextProps)
    renderHook(() => useArchive())
    const {result} = renderHook(() => useChangedArchives())
    expect(result.current).toHaveLength(0)
  })

  it('returns the list of changed archives', () => {
    mockArchive({
      entryId: 'entryId0',
      data: addDefinitions({
        quantity: 'test_value',
      }),
      changes: [{path: 'quantity', new_value: 'new_value', action: 'upsert'}],
    })
    mockArchive({
      clearArchives: false,
      entryId: 'entryId1',
      data: addDefinitions({
        quantity: 'test_value',
      }),
      changes: [
        {path: 'quantity', new_value: 'new_value', action: 'upsert'},
        {path: 'quantity', new_value: 'new_value', action: 'upsert'},
      ],
    })
    mockArchive({
      clearArchives: false,
      entryId: 'entryId2',
      data: addDefinitions({
        quantity: 'test_value',
      }),
      changes: [],
    })
    const {result} = renderHook(() => useChangedArchives())
    expect(result.current).toHaveLength(2)
  })

  it('renders on change', () => {
    const archive = mockArchive({
      data: addDefinitions({
        quantity: 'test_value',
      }),
    })
    const {result} = renderHook(() => useChangedArchives())
    expect(result.current).toHaveLength(0)
    act(() => archive.submitElementChange('quantity', 'upsert', 'new_value'))
    expect(result.current).toHaveLength(1)
  })

  it('renders on new changed archive', () => {
    const {result} = renderHook(() => useChangedArchives())
    expect(result.current).toHaveLength(0)
    act(() =>
      mockArchive({
        data: addDefinitions({
          quantity: 'test_value',
        }),
        changes: [{path: 'quantity', new_value: 'new_value', action: 'upsert'}],
      }),
    )
    expect(result.current).toHaveLength(1)
  })
})

describe('getDefinition fallback resolution', () => {
  it('resolves a compact graph definition chain for a referenced quantity', async () => {
    const entryArchivePath =
      'metainfo/nomad.datamodel.datamodel/section_definitions/6'
    const runPath = 'metainfo/runschema.run/section_definitions/3'
    const calculationPath =
      'metainfo/runschema.calculation/section_definitions/40'
    const dosPath = 'metainfo/runschema.calculation/section_definitions/17'
    const graph: JSONObject = {
      metainfo: {
        'nomad.datamodel.datamodel': {
          section_definitions: {
            6: {
              m_def: sectionMDef,
              name: 'EntryArchive',
              quantities: [],
              sub_sections: [
                {
                  m_def: subSectionMDef,
                  name: 'run',
                  repeats: true,
                  sub_section: runPath,
                },
              ],
              base_sections: [],
            },
          },
        },
        'runschema.run': {
          section_definitions: {
            3: {
              m_def: sectionMDef,
              name: 'Run',
              quantities: [],
              sub_sections: [
                {
                  m_def: subSectionMDef,
                  name: 'calculation',
                  repeats: true,
                  sub_section: calculationPath,
                },
              ],
              base_sections: [],
            },
          },
        },
        'runschema.calculation': {
          section_definitions: {
            40: {
              m_def: sectionMDef,
              name: 'Calculation',
              quantities: [],
              sub_sections: [
                {
                  m_def: subSectionMDef,
                  name: 'dos_electronic',
                  repeats: true,
                  sub_section: dosPath,
                },
              ],
              base_sections: [],
            },
            17: {
              m_def: sectionMDef,
              name: 'Dos',
              quantities: [
                {
                  m_def: quantityMDef,
                  name: 'energies',
                  type: {type_kind: 'python', type_data: 'float64'},
                  shape: ['*'],
                },
              ],
              sub_sections: [],
              base_sections: [],
            },
          },
        },
      },
      entries: {
        entryId: {
          archive: {
            m_def: {m_def: entryArchivePath, m_def_id: 'root-revision'},
            run: [
              {
                m_def: {m_def: runPath, m_def_id: 'run-revision'},
                calculation: [
                  {
                    m_def: {
                      m_def: calculationPath,
                      m_def_id: 'calculation-revision',
                    },
                    dos_electronic: [
                      {
                        m_def: {m_def: dosPath, m_def_id: 'dos-revision'},
                        energies: [1, 2, 3],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
      },
    }

    await resolveGraphResponseMDefs(graph)

    const entry = (graph.entries as JSONObject).entryId as JSONObject
    const definition = getDefinition(
      entry.archive as MSectionResponse,
      'run/0/calculation/0/dos_electronic/0/energies',
    )
    expect(definition?.[0].name).toBe('Dos')
    expect(definition?.[1]?.name).toBe('energies')
  })

  it('resolves nested property path when child.m_def is an unresolvable placeholder object', () => {
    const archiveData = addDefinitions({
      run: [
        {
          calculation: [
            {
              dos_electronic: [
                {
                  energies: [1, 2, 3],
                },
              ],
            },
          ],
        },
      ],
    })
    const run = (archiveData.run as MSectionResponse[])[0]
    const calculation = (run.calculation as MSectionResponse[])[0]
    const archiveDefinition = archiveData.m_def as MDefResponse
    archiveDefinition.name = 'EntryArchive'
    run.m_def = {
      m_def: 'unresolvable_hash_1',
    } as MDefResponse
    calculation.m_def = {m_def: 'unresolvable_hash_2'} as MDefResponse

    const res = getDefinition(
      archiveData as unknown as MSectionResponse,
      'run/0/calculation/0/dos_electronic/0/energies',
    )
    expect(res).toBeDefined()
    expect(res?.[1]?.name).toBe('energies')
  })
  it('resolves negative indices from the end of a repeating subsection', () => {
    const archiveData = addDefinitions({
      runs: [{name: 'first'}, {name: 'last', energy: 1}],
    })
    const runs = archiveData.runs as MSectionResponse[]
    runs[1].m_def = addDefinitions({
      name: 'last',
      energy: 1,
    }).m_def as MDefResponse

    const res = getDefinition(archiveData, 'runs/-1/energy')
    expect(res?.[1]?.name).toBe('energy')
  })

  it('resolves section definitions for negative indices', () => {
    const archiveData = addDefinitions({
      runs: [{name: 'first'}, {name: 'last', energy: 1}],
    })
    const runs = archiveData.runs as MSectionResponse[]
    runs[1].m_def = addDefinitions({
      name: 'last',
      energy: 1,
    }).m_def as MDefResponse

    const last = getSectionDefinition(archiveData, 'runs/-1')
    expect(last?.all_properties?.energy).toBeDefined()
    const first = getSectionDefinition(archiveData, 'runs/0')
    expect(first?.all_properties?.energy).toBeUndefined()
    expect(getSectionDefinition(archiveData, 'runs/-2')).toBe(
      getSectionDefinition(archiveData, 'runs/0'),
    )
  })

  it('resolves paths through repeating subsections without data', () => {
    const archiveData = addDefinitions({runs: [{energy: 1}]})
    delete archiveData.runs

    const res = getDefinition(archiveData, 'runs/0/energy')
    expect(res?.[1]?.name).toBe('energy')
  })
})

describe('sections that the server removed', () => {
  const ref = '__INTERNAL__:../uploads/u/archive/e#/section'
  const request = {data: {m_request: {directive: 'plain'}}} as MSectionRequest

  /** An archive with loaded subsections, and a response of its `data`. */
  function setup(
    values: Record<string, unknown>,
    raw: Record<string, unknown> = values,
  ) {
    const loaded = addDefinitions({
      data: {
        q: 1,
        single: {name: 'single'},
        items: [{name: 'a'}, {name: 'b'}],
        others: [{name: 'c'}],
      },
    } as MSectionResponse)
    const archive = mockArchive({data: loaded})
    const data = loaded.data as MSectionResponse
    const item = (data.items as MSectionResponse[])[0]
    const response = {
      m_def: loaded.m_def,
      data: {
        m_def: data.m_def,
        ...structuredClone(values),
      },
    } as MSectionResponse
    for (const value of Object.values(response.data as MSectionResponse)) {
      if (Array.isArray(value)) {
        value.forEach((entry) => (entry.m_def = item.m_def))
      }
    }
    const commit = (commitRequest = request, withRaw = true) => {
      archive.startUpdate(commitRequest)
      archive.commitUpdate(
        response,
        {},
        withRaw ? ({data: raw} as MSectionResponse) : undefined,
      )
    }
    const names = (path: string) =>
      archive.getValue<{name: string}[]>(path)?.map((entry) => entry.name)
    return {archive, commit, names}
  }

  it('removes subsections that the server does not have', () => {
    // the processing that followed a save removed `single` and `others`,
    // and the last of the `items`
    const {archive, commit, names} = setup({q: 1, items: [{name: 'a'}]})
    commit()

    expect(archive.getValue('data/single')).toBeUndefined()
    expect(archive.getValue('data/others')).toBeUndefined()
    expect(names('data/items')).toEqual(['a'])
    expect(archive.getValue('data/q')).toBe(1)
  })

  it('keeps subsections that the response only references', () => {
    const {archive, commit, names} = setup(
      {q: 1, single: {}, items: [], others: []},
      {q: 1, single: ref, items: ref, others: ref},
    )
    commit()

    expect(archive.getValue('data/single/name')).toBe('single')
    expect(names('data/items')).toEqual(['a', 'b'])
    expect(names('data/others')).toEqual(['c'])
  })

  it('keeps the page of a list', () => {
    const {commit, names} = setup(
      {q: 1, items: [{name: 'a'}]},
      {
        q: 1,
        items: [{name: 'a'}],
        m_response: {subsection_lists: {items: {pagination: {total: 2}}}},
      },
    )
    commit()

    expect(names('data/items')).toEqual(['a', 'b'])
  })

  it.each([
    ['include patterns', {data: {m_request: {include: ['q']}}}],
    ['exclude patterns', {data: {m_request: {exclude: ['none']}}}],
    ['layouts', {data: {m_request: {directive: 'auto_from_layout'}}}],
    [
      'inherited patterns',
      {m_request: {include: ['data']}, data: {m_request: {}}},
    ],
  ])('keeps what a response with %s leaves out', (_, filtered) => {
    const {archive, commit, names} = setup({q: 1})
    commit(filtered as MSectionRequest)

    expect(archive.getValue('data/single/name')).toBe('single')
    expect(names('data/items')).toEqual(['a', 'b'])
    expect(names('data/others')).toEqual(['c'])
  })

  it('keeps subsections with unsaved changes', () => {
    const {archive, commit, names} = setup({q: 1})
    archive.submitElementChange('data/single/name', 'upsert', 'changed')
    archive.submitElementChange('data/items/1/name', 'upsert', 'changed')
    commit()

    expect(archive.getValue('data/single/name')).toBe('changed')
    expect(names('data/items')).toEqual(['a', 'changed'])
    // no changes: removed
    expect(archive.getValue('data/others')).toBeUndefined()
  })

  it('keeps loaded lists without the raw response', () => {
    const {archive, commit, names} = setup({q: 2})
    // did fail for the missing lists
    commit(request, false)

    expect(archive.getValue('data/q')).toBe(2)
    expect(archive.getValue('data/single/name')).toBe('single')
    expect(names('data/items')).toEqual(['a', 'b'])
    expect(names('data/others')).toEqual(['c'])
  })
})

describe('raw archive', () => {
  const ref = '__INTERNAL__:../uploads/u/archive/e#/section'

  it('keeps loaded raw data when merging', () => {
    const existing = {
      a: {b: 1},
      list: [{x: 1}, {x: 2}],
      m_response: {subsection_lists: {list: {pagination: {total: 2}}}},
    }
    const merged = mergeSourceValue(existing, {
      a: ref,
      list: [null, {x: 3}, {x: 4}],
      m_response: {subsection_lists: {list: {pagination: {total: 3}}}},
      c: ref,
    })
    expect(merged).toBe(existing)
    expect(existing).toEqual({
      a: {b: 1},
      list: [{x: 1}, {x: 3}, {x: 4}],
      m_response: {subsection_lists: {list: {pagination: {total: 3}}}},
      c: ref,
    })
  })

  it('replaces references and missing values with loaded data', () => {
    expect(mergeSourceValue(ref, {b: 1})).toEqual({b: 1})
    expect(mergeSourceValue(undefined, [null, 1])).toEqual([null, 1])
    expect(mergeSourceValue(null, ref)).toBe(ref)
    expect(mergeSourceValue(1, 2)).toBe(2)
  })

  it('is dropped once after changes were saved', () => {
    const archive = mockArchive({data: addDefinitions({q: 1})})
    archive.mergeSource({data: {removed: ref}} as MSectionResponse)

    // nothing was saved, the raw archive is kept
    archive.dropStaleSource()
    expect(archive.getSourceValue('data/removed')).toBe(ref)

    archive.submitElementChange('q', 'upsert', 2)
    archive.clearChangeStack()
    // the saved changes are kept until the raw archive is loaded again
    expect(archive.changeStack).toHaveLength(0)
    expect(archive.savedChanges).toHaveLength(1)
    expect(archive.getSourceValue('data/removed')).toBe(ref)

    archive.dropStaleSource()
    expect(archive.sourceArchive).toEqual({})
    expect(archive.savedChanges).toHaveLength(0)

    // only once
    archive.mergeSource({data: {loaded: ref}} as MSectionResponse)
    archive.dropStaleSource()
    expect(archive.getSourceValue('data/loaded')).toBe(ref)
  })

  it('notifies update listeners when the response cannot be merged', () => {
    const archive = mockArchive({data: addDefinitions({q: 1})})
    const listener = vi.fn()
    archive.registerUpdateListener(listener)

    // a response without definitions
    archive.startUpdate({q: '*'})
    expect(() => archive.commitUpdate({q: 1}, {}, {q: 1})).toThrow()
    archive.abortUpdate()

    // the raw archive was merged, its views must show it
    expect(archive.getSourceValue('q')).toBe(1)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('notifies update listeners when data from the server is merged', () => {
    const archive = mockArchive()
    const listener = vi.fn()
    const unregister = archive.registerUpdateListener(listener)

    archive.mergeSource({data: {items: ref}} as MSectionResponse)
    expect(listener).toHaveBeenCalledTimes(1)
    expect(archive.getSourceValue('data/items')).toBe(ref)
    expect(archive.getValue('data')).toBeUndefined()

    archive.startUpdate({q: '*'})
    archive.commitUpdate(addDefinitions({q: 1}), {})
    expect(listener).toHaveBeenCalledTimes(2)

    unregister()
    archive.mergeSource({})
    expect(listener).toHaveBeenCalledTimes(2)
  })
})
