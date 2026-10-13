import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {act, renderHook, waitFor} from '@testing-library/react'
import {ReactNode, createElement} from 'react'
import {vi} from 'vitest'

import {MSectionResponse} from '../../models/graphResponseModels'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {allArchives} from '../archive/useArchive'
import usePlotSection, {
  getUnloadedReferenceSections,
  resolveSliceRange,
} from './usePlotSection'

const mocks = vi.hoisted(() => ({queryFn: vi.fn()}))

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => ({}),
}))

vi.mock('../../api/queries', async () => {
  const {queryKeys} = await import('../../api/queryKeys')
  return {
    getArchiveOptions: (_api: unknown, entryId: string, path: string) => ({
      queryKey: queryKeys.archive.detail(entryId, path),
      queryFn: () => mocks.queryFn(path),
    }),
  }
})

const ref = (path: string) =>
  `__INTERNAL__:../uploads/upload_id/archive/entry_id#/data/${path}`

describe('resolveSliceRange', () => {
  it.each([
    [':', [0, 3]],
    ['1:', [1, 3]],
    [':2', [0, 2]],
    ['-2:', [1, 3]],
    [':-1', [0, 2]],
    ['-5:5', [0, 3]],
  ])('resolves %s', (part, expected) => {
    expect(resolveSliceRange(part, 3)).toEqual(expected)
  })

  it.each(['a:b', '1:2:3'])('returns nothing for %s', (part) => {
    expect(resolveSliceRange(part, 3)).toBeUndefined()
  })
})

describe('getUnloadedReferenceSections', () => {
  // The raw response, with references for data that was not loaded.
  const source: MSectionResponse = {
    wavelength: [1, 2],
    runs: [
      {energy: 1, time: ref('runs/0/time')},
      {energy: 2, time: [0, 5]},
      {energy: 3, time: ref('runs/2/time')},
    ],
    settings: {profile: ref('settings/profile')},
  }
  // The archive, where the API client replaced the references.
  const section: MSectionResponse = {
    wavelength: [1, 2],
    runs: [{energy: 1, time: {}}, {energy: 2, time: [0, 5]}, {energy: 3}],
    settings: {profile: {m_def: 'HeatingProfile'}},
  }

  it.each([
    ['loaded quantities', {x: '#wavelength', y: '#runs/1/time'}, []],
    ['a quantity in a section', {x: '#runs/0/time'}, ['runs/0']],
    ['negative indices', {x: '#runs/-1/time'}, ['runs/2']],
    ['slices', {x: '#runs/:/time'}, ['runs/0', 'runs/2']],
    ['slices of loaded quantities', {x: '#runs/:/energy'}, []],
    ['bounded slices', {x: '#runs/0:2/time'}, ['runs/0']],
    ['slices with negative bounds', {x: '#runs/-1:/time'}, ['runs/2']],
    ['invalid slices', {x: '#runs/a:b/time'}, []],
    ['a section', {x: '#settings/profile/time'}, ['settings/profile']],
    ['references in lists', {x: ['#runs/0/time']}, ['runs/0']],
    ['nested references', {marker: {color: '#runs/2/time'}}, ['runs/2']],
    ['hex colors', {marker: {color: '#ff0000'}}, []],
    ['paths without data', {x: '#calibrations/0/reference'}, []],
  ])('returns the sections for %s', (_, data, expected) => {
    expect(getUnloadedReferenceSections(section, source, {data})).toEqual(
      expected,
    )
  })

  it('returns nothing for data that was loaded later', () => {
    const loaded = {
      ...section,
      runs: [
        {energy: 1, time: [0, 5]},
        {energy: 2, time: [0, 5]},
        {energy: 3, time: [1]},
      ],
    }
    expect(
      getUnloadedReferenceSections(loaded, source, {data: {x: '#runs/:/time'}}),
    ).toEqual([])
  })

  it('returns nothing without a section', () => {
    expect(
      getUnloadedReferenceSections(undefined, undefined, {
        data: {x: '#runs/0/time'},
      }),
    ).toEqual([])
  })
})

describe('usePlotSection', () => {
  const figure = {data: {x: '#runs/0/time', y: '#runs/0/energy'}}

  function setup() {
    const data = addDefinitions({
      data: {runs: [{energy: 1, time: {}}]},
    })
    const archive = mockArchive({data})
    // the time was not loaded with the section
    archive.sourceArchive = {
      data: {runs: [{energy: 1, time: ref('runs/0/time')}]},
    }
    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    const wrapper = ({children}: {children: ReactNode}) =>
      createElement(QueryClientProvider, {client: queryClient}, children)
    return {archive, data, wrapper}
  }

  beforeEach(() => {
    mocks.queryFn.mockReset()
  })

  afterEach(() => {
    allArchives.clear()
  })

  it('returns the section without loading when the references are loaded', () => {
    const {wrapper} = setup()
    const {result} = renderHook(
      () => usePlotSection('data/figures/0', {data: {y: '#runs/0/energy'}}),
      {wrapper},
    )
    expect(result.current.value).toMatchObject({runs: [{energy: 1}]})
    expect(mocks.queryFn).not.toHaveBeenCalled()
  })

  it('resolves definitions relative to the section that holds the figures', () => {
    const {wrapper} = setup()
    const {result} = renderHook(
      () => usePlotSection('data/figures/0', figure),
      {wrapper},
    )
    expect(result.current.definitions.property('runs/0/energy')?.name).toBe(
      'energy',
    )
  })

  it('loads the sections that the references need', async () => {
    const {archive, data, wrapper} = setup()
    mocks.queryFn.mockImplementation(async () => {
      const runs = (data.data as MSectionResponse).runs as MSectionResponse[]
      runs[0].time = [0, 5]
      archive.mergeSource({
        data: {runs: [{energy: 1, time: [0, 5]}]},
      } as MSectionResponse)
      return {}
    })
    const {result} = renderHook(
      () => usePlotSection('data/figures/0', figure),
      {wrapper},
    )
    await waitFor(() =>
      expect(result.current.value).toMatchObject({
        runs: [{energy: 1, time: [0, 5]}],
      }),
    )
    expect(mocks.queryFn).toHaveBeenCalledTimes(1)
    expect(mocks.queryFn).toHaveBeenCalledWith('data/runs/0')
  })

  it('keeps waiting for the data while it is loading', async () => {
    const {wrapper} = setup()
    mocks.queryFn.mockReturnValue(new Promise(() => {}))
    const {result} = renderHook(
      () => usePlotSection('data/figures/0', figure),
      {wrapper},
    )
    await act(async () => {})
    expect(mocks.queryFn).toHaveBeenCalledWith('data/runs/0')
    expect(result.current.value).toBeUndefined()
  })
})
