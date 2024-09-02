import {act, renderHook} from '@testing-library/react'
import {vi} from 'vitest'

import {MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {archiveRequest} from '../../pages/entry/entryRoute'
import * as useRouteData from '../routing/useRouteData'
import {addDefinitions, mockArchive, removeDefinitions} from './archive.helper'
import {Archive, allArchives, useArchiveProperty} from './useArchive'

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
        {r: [{}]},
        {r: '*'},
        {r: [{}]},
        {r: [{}]},
        [],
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
        {r: [{}]},
        {'r[0]': '*'},
        {r: [{}]},
        {r: [{}]},
        [],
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

        // add definitions to make the function work
        addDefinitions(response, {q: 1, s: {}, r: []})

        archive.archive = initialArchive
        const updates = archive.updateArchive(request, response)
        expect(archive.archive.m_def).not.toBeUndefined()

        // remove definitions to make the comparison simpler
        removeDefinitions(archive.archive)

        expect(archive.archive).toEqual(expectedArchive)
        expect(updates).toEqual(expectedUpdates)
      },
    )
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
    vi.spyOn(useRouteData, 'default').mockReturnValue({
      entry_id: 'otherEntryId',
    })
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
    act(() => archive.updateArchive({q: '*'}, addDefinitions({q: 1})))
    expect(result.current.value).toEqual(1)
    expect(renderCounter).toHaveBeenCalledTimes(2)
  })

  it('does not re-render if something else updates', () => {
    const {result} = renderHook(() => useArchiveWithRenderCounter('q'))
    expect(result.current.value).toEqual(undefined)
    act(() => archive.updateArchive({s: '*'}, addDefinitions({s: {}})))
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
})
