import {describe, expect, it, vi} from 'vitest'

import {buildGreensFunctionPlots} from './greensFunctions'

const unusedResolver = () => undefined

describe('buildGreensFunctionPlots', () => {
  it('resolves graph references and selects the correct complex components', () => {
    const path = '/uploads/upload/entries/entry/archive/greens_functions/0'
    const tensor = (values: number[]) => [[[values], [values]]]
    const referencedData: Record<string, unknown> = {
      [`${path}/tau`]: [0, 1],
      [`${path}/matsubara_freq`]: [-1, 1],
      [`${path}/greens_function_tau`]: {
        re: tensor([1, 2]),
        im: tensor([10, 20]),
      },
      [`${path}/greens_function_iw`]: {
        re: tensor([30, 40]),
        im: tensor([-3, -4]),
      },
      [`${path}/self_energy_iw`]: {
        re: tensor([50, 60]),
        im: tensor([-5, -6]),
      },
    }
    const plots = buildGreensFunctionPlots(
      [
        {
          tau: `${path}/tau`,
          matsubara_freq: `${path}/matsubara_freq`,
          greens_function_tau: `${path}/greens_function_tau`,
          greens_function_iw: `${path}/greens_function_iw`,
          self_energy_iw: `${path}/self_energy_iw`,
        },
      ],
      (reference) => referencedData[reference],
      'paramagnetic',
    )
    expect(plots.map((plot) => plot.yLabel)).toEqual([
      'Re G(τ)',
      'Im G(iω<sub>n</sub>)',
      'Im Σ(iω<sub>n</sub>)',
    ])
    // Paramagnetic up/down channels are degenerate, as in the legacy viewer.
    expect(plots.map((plot) => plot.traces.length)).toEqual([1, 1, 1])
    expect(plots[0].traces[0].x).toEqual([0, 1])
    expect(plots[1].traces[0].x).toEqual([-1, 1])
    expect(plots.map((plot) => plot.traces[0].y)).toEqual([
      [1, 2],
      [-3, -4],
      [-5, -6],
    ])
    expect(plots[0].traces[0].name).not.toContain('spin')
  })

  it('supports all five plot types with inline tensors and nested axes', () => {
    const complex = {re: [[[[1, 2]]]], im: [[[[-3, -4]]]]}
    const plots = buildGreensFunctionPlots(
      {
        type: 'lattice',
        label: 'DMFT',
        tau: [[0, 1]],
        matsubara_freq: [2, 3],
        frequencies: [4, 5],
        greens_function_tau: complex,
        greens_function_iw: complex,
        self_energy_iw: complex,
        greens_function_freq: complex,
        self_energy_freq: complex,
      },
      unusedResolver,
    )
    expect(plots).toHaveLength(5)
    expect(plots.map((plot) => plot.traces[0].x)).toEqual([
      [0, 1],
      [2, 3],
      [2, 3],
      [4, 5],
      [4, 5],
    ])
    expect(plots.map((plot) => plot.traces[0].y)).toEqual([
      [1, 2],
      [-3, -4],
      [-3, -4],
      [-3, -4],
      [-3, -4],
    ])
    expect(plots[0].title).toContain('DMFT · lattice')
  })

  it('retains distinct atoms, orbitals and spin channels without provenance', () => {
    const data = {
      tau: [0, 1],
      greens_function_tau: {
        re: [
          [
            [
              [1, 2],
              [3, 4],
            ],
            [
              [5, 6],
              [7, 8],
            ],
          ],
          [[[9, 10]], [[11, 12]]],
        ],
      },
    }
    const plots = buildGreensFunctionPlots(data, unusedResolver)
    expect(plots[0].traces).toHaveLength(6)
    expect(plots[0].traces[3]).toMatchObject({
      name: 'Atom 1 · orbital 2 · spin 2',
      atomIndex: 0,
      spinIndex: 1,
      orbitalIndex: 1,
      y: [7, 8],
    })
    expect(plots[0].traces[5].name).toBe('Atom 2 · orbital 1 · spin 2')
    expect(
      buildGreensFunctionPlots(data, unusedResolver, 'paramagnetic')[0].traces,
    ).toHaveLength(3)
    expect(
      buildGreensFunctionPlots(data, unusedResolver, 'ferromagnetic')[0].traces,
    ).toHaveLength(6)
  })

  it('keeps independently referenced sections and impurity/lattice plots separate', () => {
    const refs = new Map([
      ['/uploads/upload/entries/other/archive/tau', [0, 1]],
      ['/uploads/upload/entries/other/archive/signal', {re: [[[[1, 2]]]]}],
    ])
    const resolve = vi.fn((reference: string) => refs.get(reference))
    const plots = buildGreensFunctionPlots(
      ['impurity', 'lattice'].map((type) => ({
        type,
        tau: 'uploads/upload/entries/other/archive/tau',
        greens_function_tau: '/uploads/upload/entries/other/archive/signal',
      })),
      resolve,
    )
    expect(plots).toHaveLength(2)
    expect(plots[0].title).toContain('impurity')
    expect(plots[1].title).toContain('lattice')
    expect(plots[0].key).not.toBe(plots[1].key)
    expect(resolve).toHaveBeenCalledWith(
      '/uploads/upload/entries/other/archive/tau',
    )
  })

  it('preserves gaps and skips malformed channels without hiding valid ones', () => {
    const plots = buildGreensFunctionPlots(
      {
        tau: [0, 1, 2],
        greens_function_tau: {
          re: [
            [
              [
                [1, null, Infinity],
                [1, 2],
                ['bad', 2, 3],
                [null, null, null],
              ],
            ],
          ],
        },
      },
      unusedResolver,
    )
    expect(plots[0].traces).toHaveLength(1)
    expect(plots[0].traces[0].y).toEqual([1, null, null])
  })

  it('does not mutate the archive or tensors', () => {
    const data = [
      {
        tau: [[0, 1]],
        greens_function_tau: {re: [[[[1, 2]]]]},
      },
    ]
    const before = structuredClone(data)
    buildGreensFunctionPlots(data, unusedResolver, 'paramagnetic')
    expect(data).toEqual(before)
  })

  it.each([
    undefined,
    null,
    [],
    {},
    '__INTERNAL__:reference',
    {tau: [0, Infinity], greens_function_tau: {re: [[[[1, 2]]]]}},
    {tau: [0, 1], greens_function_tau: {im: [[[[1, 2]]]]}},
  ])('omits absent or unusable data: %j', (data) => {
    expect(buildGreensFunctionPlots(data, unusedResolver)).toEqual([])
  })

  it('does not fail when references cannot be resolved', () => {
    const plots = buildGreensFunctionPlots(
      {
        tau: [0, 1],
        greens_function_tau: {re: [[[[1, 2]]]]},
        matsubara_freq: 'missing-axis',
        self_energy_iw: 'missing-signal',
      },
      () => {
        throw new Error('Not loaded')
      },
    )
    expect(plots).toHaveLength(1)
  })
})
