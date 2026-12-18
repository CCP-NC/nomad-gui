/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import type {ReactNode} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import type {Api} from '../../../api/ApiContext'
import useApi from '../../../api/useApi'
import {NmrIsotopeProvider, getIsotopeInfo} from '../../search/nmr/nmrIsotopes'
import {
  getMagresViewExtension,
  openEntryInMagresView,
} from './magresViewHandoff'
import {
  type NmrEntryArchive,
  buildMattervizIsotopeProps,
  buildMattervizStructure,
  compute1DSpectrum,
  computeSiteEquivalenceDeviations,
  extractNmrEntrySummary,
  getSiteKey,
  parseElnReference,
  symmetricEigenvalues3x3,
} from './nmrArchiveAdapter'
import {NmrEntryOverview} from './NmrEntryOverview'

vi.mock('@tanstack/react-router', () => ({
  Link: ({children, to}: {children: ReactNode; to?: string}) => (
    <a href={to}>{children}</a>
  ),
  useParams: () => ({entryId: 'entry-nmr-1', appPath: 'app'}),
}))

vi.mock('../../../api/useApi')

vi.mock('../../../legacy/components/plotting/Plot', () => ({
  default: ({
    data,
    onClick,
    'data-testid': testId,
  }: {
    data?: Array<{customdata?: string[]}>
    onClick?: (e: {points: Array<{customdata: string}>}) => void
    'data-testid'?: string
  }) => (
    <div
      data-testid={testId || 'mock-plot'}
      data-trace-count={data?.length ?? 0}
      onClick={() => {
        const markerTrace = data?.find((t) => Array.isArray(t.customdata))
        if (markerTrace?.customdata?.[0]) {
          onClick?.({points: [{customdata: markerTrace.customdata[0]}]})
        }
      }}
    />
  ),
}))

vi.mock('matterviz/elements', () => ({}))

const SAMPLE_ARCHIVE: NmrEntryArchive = {
  metadata: {license: 'CC BY 4.0'},
  results: {
    material: {
      elements: ['C', 'H', 'O'],
      chemical_formula_hill: 'C2H4O2',
      chemical_formula_reduced: 'CH2O',
      symmetry: {
        space_group_symbol: 'Pna2_1',
        space_group_number: 33,
      },
    },
    method: {
      workflow_name: 'NMR Magres',
      simulation: {
        program_name: 'CASTEP',
        program_version: '24.1',
      },
    },
    properties: {
      spectroscopic: {
        chemical_groups: ['carboxylic', 'alkane'],
        nmr_sites: [
          {
            element: 'C',
            site_label: 'C_1',
            atom_index: 0,
            equivalent_atom_indices: [0, 2],
            multiplicity: 2,
            chemical_group: 'carboxylic',
            atom_types: ['Cq_carboxylic'],
            magnetic_shielding_isotropy: 12.5,
            magnetic_shielding_anisotropy: 110.0,
            magnetic_shielding_span: 135.2,
            magnetic_shielding_skew: 0.42,
            efg_vzz: 0.35,
            efg_asymmetry: 0.25,
          },
          {
            element: 'H',
            site_label: 'H_1',
            atom_index: 1,
            equivalent_atom_indices: [1],
            multiplicity: 1,
            chemical_group: 'carboxylic',
            atom_types: ['HO_carboxylic'],
            magnetic_shielding_isotropy: 18.0,
            magnetic_shielding_anisotropy: 20.0,
            magnetic_shielding_span: 22.0,
            magnetic_shielding_skew: 0.5,
            efg_vzz: 0.25,
            efg_asymmetry: 0.12,
          },
        ],
      },
    },
  },
  data: {
    program: {name: 'CASTEP', version: '24.1'},
    model_system: [
      {
        lattice_vectors: [
          [5e-10, 0, 0],
          [0, 6e-10, 0],
          [0, 0, 7e-10],
        ],
        periodic_boundary_conditions: [true, true, true],
        positions: [
          [1e-10, 1.5e-10, 3.5e-10],
          [2.5e-10, 3e-10, 0],
          [4e-10, 4.5e-10, 3.5e-10],
        ],
        particle_states: [
          {chemical_symbol: 'C', label: 'C_1', atomic_number: 6},
          {chemical_symbol: 'H', label: 'H_1', atomic_number: 1},
          {chemical_symbol: 'C', label: 'C_2', atomic_number: 6},
        ],
      },
    ],
    model_method: [
      {
        name: 'NMR',
        jacobs_ladder: 'GGA',
        xc: {functional_key: 'PBE'},
        numerical_settings: [
          {
            basis_set_components: [{cutoff_energy: 600 * 1.602176634e-19}],
          },
          {
            k_mesh: [{grid: [3, 3, 2]}],
          },
        ],
      },
    ],
    outputs: [
      {
        magnetic_shieldings: [
          {
            entity_ref: '#/data/model_system/0/particle_states/0',
            value: [
              [10, 1, 0],
              [1, 12.5, 0],
              [0, 0, 15],
            ],
          },
          {
            entity_ref: '#/data/model_system/0/particle_states/1',
            value: [
              [18, 0, 0],
              [0, 18, 0],
              [0, 0, 18],
            ],
          },
        ],
        electric_field_gradients: [
          {
            entity_ref: '#/data/model_system/0/particle_states/1',
            value: [
              [-0.1, 0, 0],
              [0, -0.15, 0],
              [0, 0, 0.25],
            ],
          },
        ],
      },
    ],
    ccpnc_metadata: {
      material_properties: {chemical_name: 'Acetic Acid'},
      ccpnc_record: {license: 'CC BY 4.0', immutable_id: '0000042'},
      external_database_reference: {
        external_database_name: 'csd',
        external_database_reference_code: 'ACETAC01',
      },
      publication_record: {doi: '10.1234/acetic'},
    },
    metadata_eln_reference:
      '../uploads/upload-1/archive/eln-entry-99#data',
  },
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('nmrArchiveAdapter', () => {
  it('converts NOMAD model_system + NMR outputs into MatterViz structure with exact fractional coords and tensors', () => {
    const result = buildMattervizStructure(SAMPLE_ARCHIVE)
    expect(result).not.toBeNull()
    expect(result?.hasShielding).toBe(true)
    expect(result?.hasEfg).toBe(true)

    const {structure} = result!
    expect(structure.lattice?.a).toBeCloseTo(5.0, 6)
    expect(structure.lattice?.b).toBeCloseTo(6.0, 6)
    expect(structure.lattice?.c).toBeCloseTo(7.0, 6)
    expect(structure.lattice?.volume).toBeCloseTo(210.0, 6)

    expect(structure.sites).toHaveLength(3)
    expect(structure.sites[0].xyz).toEqual([1, 1.5, 3.5])
    expect(structure.sites[0].abc[0]).toBeCloseTo(0.2, 6)
    expect(structure.sites[0].abc[1]).toBeCloseTo(0.25, 6)
    expect(structure.sites[0].abc[2]).toBeCloseTo(0.5, 6)
    expect(structure.sites[0].properties.shielding).toEqual([
      [10, 1, 0],
      [1, 12.5, 0],
      [0, 0, 15],
    ])
    expect(structure.sites[1].properties.electric_field_gradient).toEqual([
      [-0.1, 0, 0],
      [0, -0.15, 0],
      [0, 0, 0.25],
    ])
    expect(structure.properties?.tensor_units).toEqual({
      shielding: 'ppm',
      electric_field_gradient: 'a.u.',
    })
  })

  it('maps selected quadrupolar isotopes and moments for MatterViz without spin-1/2 warnings', () => {
    const overrides: Record<string, string> = {H: '2', O: '17'}
    const props = buildMattervizIsotopeProps(['H', 'C', 'O'], (el) =>
      getIsotopeInfo(el, overrides[el]),
    )
    expect(props.isotopes).toEqual({H: 2, O: 17})
    expect(props.isotopes.C).toBeUndefined()
    expect(props.quadrupole_moments.H?.[2]).toBeCloseTo(2.86, 1)
    expect(props.quadrupole_moments.O?.[17]).toBeCloseTo(-25.58, 1)
  })

  it('extracts calculation and CCP-NC metadata summary including cutoff eV and ELN link', () => {
    const summary = extractNmrEntrySummary(SAMPLE_ARCHIVE, {
      entry_id: 'entry-nmr-1',
    } as never)
    expect(summary.chemicalName).toBe('Acetic Acid')
    expect(summary.spaceGroup).toBe('Pna2_1 (#33)')
    expect(summary.programName).toBe('CASTEP')
    expect(summary.programVersion).toBe('24.1')
    expect(summary.xcFunctional).toBe('PBE')
    expect(summary.cutoffEnergyEv).toBeCloseTo(600, 4)
    expect(summary.kMeshGrid).toBe('3 × 3 × 2')
    expect(summary.externalDbLabel).toBe('CSD')
    expect(summary.externalDbCode).toBe('ACETAC01')
    expect(summary.doi).toBe('10.1234/acetic')
    expect(summary.elnTarget).toEqual({
      uploadId: 'upload-1',
      entryId: 'eln-entry-99',
    })
    expect(parseElnReference('invalid')).toBeUndefined()
  })

  it('computes physically exact Lorentzian and Gaussian FWHM lineshapes and linear referencing', () => {
    const singleSite = [
      {
        site: {
          element: 'C',
          site_label: 'C_1',
          multiplicity: 4,
          magnetic_shielding_isotropy: 100,
        },
        idx: 0,
      },
    ]

    for (const lineshape of ['lorentzian', 'gaussian'] as const) {
      const fwhm = 4.0
      const res = compute1DSpectrum(singleSite, {
        lineshape,
        broadeningPpm: fwhm,
        gridPoints: 1001,
      })
      const maxY = Math.max(...res.yCurve)
      expect(maxY).toBeCloseTo(4.0, 2)

      // At x = x0 + FWHM / 2, height must be half of peak maximum (2.0)
      const targetX = 100 + fwhm / 2
      let nearestIdx = 0
      let bestDist = Infinity
      res.xGrid.forEach((x, i) => {
        const d = Math.abs(x - targetX)
        if (d < bestDist) {
          bestDist = d
          nearestIdx = i
        }
      })
      expect(res.yCurve[nearestIdx]).toBeCloseTo(2.0, 1)
    }

    const referenced = compute1DSpectrum(singleSite, {
      lineshape: 'sticks',
      broadeningPpm: 2,
      referencing: {enabled: true, reference: 170, gradient: -1},
    })
    expect(referenced.isChemicalShift).toBe(true)
    expect(referenced.sticks[0].x).toBeCloseTo(70, 6)
  })

  it('computes exact symmetric 3x3 eigenvalues and flags MS/EFG spread on grouped sites', () => {
    // Rotated diagonal [10, 50, 90] plus antisymmetric part must yield [10, 50, 90]
    const theta = (37 * Math.PI) / 180
    const c = Math.cos(theta)
    const s = Math.sin(theta)
    const d0 = 10
    const d1 = 50
    const d2 = 90
    const rotatedWithAsym: [
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ] = [
      [c * c * d0 + s * s * d1, c * s * (d0 - d1) + 4, -2],
      [c * s * (d0 - d1) - 4, s * s * d0 + c * c * d1, 1.5],
      [2, -1.5, d2],
    ]
    const eigs = symmetricEigenvalues3x3(rotatedWithAsym)
    expect(eigs[0]).toBeCloseTo(10, 6)
    expect(eigs[1]).toBeCloseTo(50, 6)
    expect(eigs[2]).toBeCloseTo(90, 6)

    const groupedSites = [
      {
        site_label: 'C_exact',
        element: 'C',
        atom_index: 0,
        equivalent_atom_indices: [0, 1],
        multiplicity: 2,
      },
      {
        site_label: 'C_drift',
        element: 'C',
        atom_index: 2,
        equivalent_atom_indices: [2, 3],
        multiplicity: 2,
      },
    ]
    const archive: NmrEntryArchive = {
      data: {
        outputs: [
          {
            magnetic_shieldings: [
              {
                entity_ref: '#/data/model_system/0/particle_states/0',
                value: [
                  [10, 0, 0],
                  [0, 50, 0],
                  [0, 0, 90],
                ],
              },
              {
                entity_ref: '#/data/model_system/0/particle_states/1',
                value: rotatedWithAsym,
              },
              {
                entity_ref: '#/data/model_system/0/particle_states/2',
                value: [
                  [10, 0, 0],
                  [0, 50, 0],
                  [0, 0, 90],
                ],
              },
              {
                entity_ref: '#/data/model_system/0/particle_states/3',
                value: [
                  [10, 0, 0],
                  [0, 50.04, 0],
                  [0, 0, 90],
                ],
              },
            ],
            electric_field_gradients: [
              {
                entity_ref: '#/data/model_system/0/particle_states/2',
                value: [
                  [-0.1, 0, 0],
                  [0, -0.1, 0],
                  [0, 0, 0.2],
                ],
              },
              {
                entity_ref: '#/data/model_system/0/particle_states/3',
                value: [
                  [-0.1, 0, 0],
                  [0, -0.1005, 0],
                  [0, 0, 0.2005],
                ],
              },
            ],
          },
        ],
      },
    }

    const deviations = computeSiteEquivalenceDeviations(groupedSites, archive)
    const exactKey = getSiteKey(groupedSites[0], 0)
    const driftKey = getSiteKey(groupedSites[1], 1)

    expect(deviations[exactKey]?.hasWarning).toBe(false)
    expect(deviations[exactKey]?.msMaxSpreadPpm).toBeCloseTo(0, 6)

    expect(deviations[driftKey]?.hasWarning).toBe(true)
    expect(deviations[driftKey]?.msMaxSpreadPpm).toBeCloseTo(0.04, 6)
    expect(deviations[driftKey]?.efgMaxSpreadAu).toBeCloseTo(0.0005, 6)
  })
})

describe('magresViewHandoff', () => {
  it('validates supported file extensions', () => {
    expect(getMagresViewExtension('02_nmr/si.magres')).toBe('magres')
    expect(getMagresViewExtension('struct.CIF')).toBe('cif')
    expect(getMagresViewExtension('notes.txt')).toBeNull()
  })

  it('completes MAGRESVIEW_READY -> MAGRESVIEW_LOAD postMessage handshake', async () => {
    const posted: Array<{msg: unknown; origin: string}> = []
    const fakePopup = {
      closed: false,
      postMessage: (msg: unknown, origin: string) => {
        posted.push({msg, origin})
      },
    } as unknown as Window

    vi.spyOn(window, 'open').mockReturnValue(fakePopup)

    const api = {
      stream: vi.fn().mockResolvedValue(
        new Response('#$magres-abinitio-v1.0\n[atoms]\n[/atoms]\n', {
          status: 200,
        }),
      ),
    } as unknown as Api

    const handoffPromise = openEntryInMagresView({
      api,
      uploadId: 'up1',
      mainfile: 'sub/ethanol.magres',
      modelName: 'Ethanol',
      targetUrl: 'http://localhost:3000/magresview/',
    })

    // Simulate MagresView 2 announcing readiness
    window.dispatchEvent(
      new MessageEvent('message', {
        data: {type: 'MAGRESVIEW_READY', version: 2},
        origin: 'http://localhost:3000',
        source: fakePopup,
      }),
    )

    await handoffPromise

    expect(api.stream).toHaveBeenCalledWith('uploads/up1/raw/sub/ethanol.magres')
    expect(posted).toEqual([
      {
        msg: {
          type: 'MAGRESVIEW_LOAD',
          text: '#$magres-abinitio-v1.0\n[atoms]\n[/atoms]\n',
          name: 'Ethanol',
          extension: 'magres',
        },
        origin: 'http://localhost:3000',
      },
    ])
  })
})

describe('NmrEntryOverview', () => {
  it('renders metadata, 1D spectrum, per-site table, MagresView button, and highlights equivalent atoms on row click', async () => {
    const post = vi.fn().mockResolvedValue({
      data: {archive: SAMPLE_ARCHIVE},
    })
    vi.mocked(useApi).mockReturnValue({post, stream: vi.fn()} as never)

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })

    render(
      <QueryClientProvider client={queryClient}>
        <NmrIsotopeProvider>
          <NmrEntryOverview
            entry={
              {
                entry_id: 'entry-nmr-1',
                upload_id: 'upload-1',
                mainfile: 'acetic.magres',
                entry_type: 'CASTEP NMR Magres',
              } as never
            }
          />
        </NmrIsotopeProvider>
      </QueryClientProvider>,
    )

    expect(await screen.findByTestId('nmr-entry-overview')).toBeInTheDocument()
    expect(screen.getAllByText('Acetic Acid').length).toBeGreaterThan(0)
    expect(screen.getByText('CASTEP 24.1')).toBeInTheDocument()
    expect(screen.getByText('600 eV')).toBeInTheDocument()
    expect(screen.getByText('CSD: ACETAC01')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: /Open in MagresView 2/i}),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', {name: /Open Metadata ELN/i}),
    ).toHaveAttribute('href', '/projects/upload-1/entries/eln-entry-99')

    // Click C_1 row in per-site summary table -> highlights its 2 equivalent atoms
    const siteCell = screen.getByText('C_1')
    fireEvent.click(siteCell)
    await waitFor(() => {
      expect(screen.getByText('Highlighted: C_1 (2)')).toBeInTheDocument()
    })
  })
})
