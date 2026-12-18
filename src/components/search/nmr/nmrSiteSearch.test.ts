import {describe, expect, it} from 'vitest'

import {
  EFG_AU_MB_TO_MHZ,
  computeCqMHz,
  gammaToMHzPerT,
  getIsotopeInfo,
} from './nmrIsotopes'
import {
  RawNmrSite,
  matchSiteAgainstGroups,
  normalizeSiteFilterGroups,
} from './nmrSiteMatcher'

describe('nmrIsotopes', () => {
  it('computes Cq for quadrupolar isotopes and returns null for spin-1/2', () => {
    const h1 = getIsotopeInfo('H', '1')
    const h2 = getIsotopeInfo('H', '2')
    const o17 = getIsotopeInfo('O', '17')

    expect(h1?.label).toBe('1H')
    expect(computeCqMHz(0.278717587, h1?.info)).toBeNull()

    expect(h2?.label).toBe('2H')
    expect(computeCqMHz(0.278717587, h2?.info)).toBeCloseTo(
      EFG_AU_MB_TO_MHZ * 2.86 * 0.278717587,
      5,
    )

    expect(o17?.label).toBe('17O')
    expect(computeCqMHz(1.0, o17?.info)).toBeCloseTo(
      EFG_AU_MB_TO_MHZ * (o17?.info.Q ?? 0),
      5,
    )
    expect(gammaToMHzPerT(h1?.info.gamma ?? null)).toBeCloseTo(42.577, 2)
  })
})

describe('nmrSiteMatcher', () => {
  const sites: RawNmrSite[] = [
    {
      element: 'H',
      site_label: 'H_1',
      multiplicity: 4,
      magnetic_shielding_isotropy: 24.1,
      efg_vzz: 0.28,
    },
    {
      element: 'H',
      site_label: 'H_2',
      multiplicity: 4,
      magnetic_shielding_isotropy: 31.5,
      efg_vzz: 0.25,
    },
    {
      element: 'C',
      site_label: 'C_1',
      multiplicity: 4,
      magnetic_shielding_isotropy: 120.0,
      atom_types: ['aromatic_C'],
    },
  ]

  it('filters single-site correlated predicates accurately', () => {
    const groups = normalizeSiteFilterGroups({
      element: new Set(['H']),
      magnetic_shielding_isotropy: {gte: 25, lte: 35},
    })
    expect(groups).toHaveLength(1)
    expect(matchSiteAgainstGroups(sites[0], groups)).toEqual([])
    expect(matchSiteAgainstGroups(sites[1], groups)).toEqual([1])
    expect(matchSiteAgainstGroups(sites[2], groups)).toEqual([])
  })

  it('tags sites with their matched group index for multi-site queries', () => {
    const groups = normalizeSiteFilterGroups([
      {element: new Set(['H']), magnetic_shielding_isotropy: {gte: 25}},
      {element: new Set(['C']), atom_types: new Set(['aromatic_C'])},
    ])
    expect(groups).toHaveLength(2)
    expect(matchSiteAgainstGroups(sites[0], groups)).toEqual([])
    expect(matchSiteAgainstGroups(sites[1], groups)).toEqual([1])
    expect(matchSiteAgainstGroups(sites[2], groups)).toEqual([2])
  })
})
