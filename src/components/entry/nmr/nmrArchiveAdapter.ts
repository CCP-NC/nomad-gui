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
import type {EntryMetadataResponse} from '../../../models/graphResponseModels'
import {
  NMR_ISOTOPE_DATA,
  type IsotopeInfo,
  getDefaultIsotopeMass,
} from '../../search/nmr/nmrIsotopes'
import type {RawNmrSite} from '../../search/nmr/nmrSiteMatcher'

export const SSNMR_LAYOUT_ID = 'ssnmr'

export type Vec3 = [number, number, number]
export type Matrix3x3 = [Vec3, Vec3, Vec3]

export type MattervizSite = {
  species: Array<{element: string; occu: number; oxidation_state: number}>
  abc: Vec3
  xyz: Vec3
  label: string
  properties: Record<string, unknown>
}

export type MattervizLattice = {
  matrix: Matrix3x3
  pbc: [boolean, boolean, boolean]
  a: number
  b: number
  c: number
  alpha: number
  beta: number
  gamma: number
  volume: number
}

export type MattervizStructure = {
  sites: MattervizSite[]
  lattice?: MattervizLattice
  properties?: {
    tensor_units?: Record<string, string>
  }
}

export type NmrArchiveTensorRecord = {
  name?: string
  entity_ref?: string
  value?: number[][]
  isotropy?: number
  Vzz?: number
}

export type NmrEntryArchive = {
  metadata?: Record<string, unknown>
  results?: {
    material?: {
      elements?: string[]
      chemical_formula_hill?: string
      chemical_formula_reduced?: string
      chemical_formula_descriptive?: string
      symmetry?: {
        space_group_symbol?: string
        space_group_number?: number
        crystal_system?: string
        bravais_lattice?: string
      }
    }
    method?: {
      workflow_name?: string
      simulation?: {
        program_name?: string
        program_version?: string
        dft?: {
          xc_functional_names?: string[]
          jacobs_ladder?: string
        }
      }
    }
    properties?: {
      spectroscopic?: {
        chemical_groups?: string[]
        nmr_sites?: RawNmrSite[]
      }
    }
  }
  data?: {
    program?: {
      name?: string
      version?: string
      datetime?: string
    }
    model_system?: Array<{
      positions?: number[][]
      lattice_vectors?: number[][]
      periodic_boundary_conditions?: boolean[]
      particle_states?: Array<{
        chemical_symbol?: string
        label?: string
        atomic_number?: number
      }>
      symmetry?: Array<{
        space_group_symbol?: string
        space_group_number?: number
      }>
    }>
    model_method?: Array<{
      name?: string
      jacobs_ladder?: string
      xc?: {
        functional_key?: string
        components?: Array<{
          canonical_label?: string
          display_name?: string
        }>
      }
      numerical_settings?: Array<{
        m_def?: string
        name?: string
        basis_set_components?: Array<{
          cutoff_energy?: number
          name?: string
        }>
        k_mesh?: Array<{
          grid?: number[]
          offset?: number[]
        }>
      }>
    }>
    outputs?: Array<{
      magnetic_shieldings?: NmrArchiveTensorRecord[]
      electric_field_gradients?: NmrArchiveTensorRecord[]
    }>
    ccpnc_metadata?: {
      material_properties?: {
        chemical_name?: string
      }
      ccpnc_record?: {
        license?: string
        immutable_id?: string
        visible?: boolean
      }
      external_database_reference?: {
        external_database_name?: string
        external_database_name_other?: string
        external_database_reference_code?: string
      }
      free_text_metadata?: {
        uploader_author_notes?: string
        structural_descriptor_notes?: string
      }
      publication_record?: {
        doi?: string
      }
    }
    metadata_eln_reference?: string
  }
  workflow2?: {
    name?: string
    tasks?: Array<{name?: string}>
  }
}

export type NmrStructureBuildResult = {
  structure: MattervizStructure
  hasShielding: boolean
  hasEfg: boolean
}

export type NmrEntryMetadataSummary = {
  chemicalName?: string
  formulaHill?: string
  formulaReduced?: string
  elements: string[]
  spaceGroup?: string
  lattice?: MattervizLattice
  programName?: string
  programVersion?: string
  xcFunctional?: string
  jacobsLadder?: string
  cutoffEnergyEv?: number
  kMeshGrid?: string
  workflowName?: string
  license?: string
  immutableId?: string
  externalDbLabel?: string
  externalDbCode?: string
  doi?: string
  uploaderNotes?: string
  structuralNotes?: string
  elnTarget?: {uploadId: string; entryId: string}
}

export type SpectrumLineshape = 'lorentzian' | 'gaussian' | 'sticks'

export type ElementReferencing = {
  enabled: boolean
  reference: number
  gradient: number
}

export type SpectrumStick = {
  siteKey: string
  siteLabel: string
  x: number
  y: number
  msIso: number
  multiplicity: number
  chemicalGroup: string
  atomTypes: string[]
  atomIndices: number[]
}

export type Spectrum1DResult = {
  xGrid: number[]
  yCurve: number[]
  sticks: SpectrumStick[]
  isChemicalShift: boolean
}

const METERS_TO_ANGSTROM = 1e10
const JOULES_PER_EV = 1.602176634e-19
const RAD_TO_DEG = 180 / Math.PI

function isFiniteVec3(v: unknown): v is Vec3 {
  return (
    Array.isArray(v) &&
    v.length === 3 &&
    v.every((n) => typeof n === 'number' && Number.isFinite(n))
  )
}

function isFiniteMatrix3x3(m: unknown): m is Matrix3x3 {
  return Array.isArray(m) && m.length === 3 && m.every(isFiniteVec3)
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function det3x3(m: Matrix3x3): number {
  const [[m11, m12, m13], [m21, m22, m23], [m31, m32, m33]] = m
  return (
    m11 * (m22 * m33 - m23 * m32) -
    m12 * (m21 * m33 - m23 * m31) +
    m13 * (m21 * m32 - m22 * m31)
  )
}

function invert3x3(m: Matrix3x3): Matrix3x3 | null {
  const det = det3x3(m)
  if (!Number.isFinite(det) || Math.abs(det) < 1e-12) return null
  const inv = 1 / det
  const [[m11, m12, m13], [m21, m22, m23], [m31, m32, m33]] = m
  return [
    [
      (m22 * m33 - m23 * m32) * inv,
      (m13 * m32 - m12 * m33) * inv,
      (m12 * m23 - m13 * m22) * inv,
    ],
    [
      (m23 * m31 - m21 * m33) * inv,
      (m11 * m33 - m13 * m31) * inv,
      (m13 * m21 - m11 * m23) * inv,
    ],
    [
      (m21 * m32 - m22 * m31) * inv,
      (m12 * m31 - m11 * m32) * inv,
      (m11 * m22 - m12 * m21) * inv,
    ],
  ]
}

export function computeLatticeFromMatrix(
  matrix: Matrix3x3,
  pbc: [boolean, boolean, boolean] = [true, true, true],
): MattervizLattice {
  const [aVec, bVec, cVec] = matrix
  const a = Math.hypot(...aVec)
  const b = Math.hypot(...bVec)
  const c = Math.hypot(...cVec)
  const volume = Math.abs(det3x3(matrix))
  const safeAngle = (d: number, l1: number, l2: number) => {
    const denom = l1 * l2
    if (denom === 0) return 90
    const cos = Math.max(-1, Math.min(1, d / denom))
    return Math.acos(cos) * RAD_TO_DEG
  }
  return {
    matrix,
    pbc,
    a,
    b,
    c,
    alpha: safeAngle(dot3(bVec, cVec), b, c),
    beta: safeAngle(dot3(aVec, cVec), a, c),
    gamma: safeAngle(dot3(aVec, bVec), a, b),
    volume,
  }
}

function parseParticleStateIndex(entityRef: string | undefined): number | null {
  if (!entityRef) return null
  const match = entityRef.match(/particle_states\/(\d+)$/)
  if (!match) return null
  const idx = Number.parseInt(match[1], 10)
  return Number.isSafeInteger(idx) && idx >= 0 ? idx : null
}

/**
 * Convert `archive.data.model_system[0]` and `archive.data.outputs[0]` into a
 * MatterViz `AnyStructure` carrying 3x3 Cartesian NMR shielding (ppm) and EFG (a.u.)
 * site tensors, preserving 1:1 0-based atom indices with `results.properties.spectroscopic.nmr_sites`.
 */
export function buildMattervizStructure(
  archive: NmrEntryArchive | undefined,
): NmrStructureBuildResult | null {
  const modelSystem = archive?.data?.model_system?.[0]
  const positions = modelSystem?.positions
  const particleStates = modelSystem?.particle_states
  if (
    !Array.isArray(positions) ||
    !Array.isArray(particleStates) ||
    positions.length === 0 ||
    positions.length !== particleStates.length
  ) {
    return null
  }

  let lattice: MattervizLattice | undefined
  let invLattice: Matrix3x3 | null = null
  if (isFiniteMatrix3x3(modelSystem?.lattice_vectors)) {
    const matrix: Matrix3x3 = [
      [
        modelSystem.lattice_vectors[0][0] * METERS_TO_ANGSTROM,
        modelSystem.lattice_vectors[0][1] * METERS_TO_ANGSTROM,
        modelSystem.lattice_vectors[0][2] * METERS_TO_ANGSTROM,
      ],
      [
        modelSystem.lattice_vectors[1][0] * METERS_TO_ANGSTROM,
        modelSystem.lattice_vectors[1][1] * METERS_TO_ANGSTROM,
        modelSystem.lattice_vectors[1][2] * METERS_TO_ANGSTROM,
      ],
      [
        modelSystem.lattice_vectors[2][0] * METERS_TO_ANGSTROM,
        modelSystem.lattice_vectors[2][1] * METERS_TO_ANGSTROM,
        modelSystem.lattice_vectors[2][2] * METERS_TO_ANGSTROM,
      ],
    ]
    const rawPbc = modelSystem.periodic_boundary_conditions
    const pbc: [boolean, boolean, boolean] =
      Array.isArray(rawPbc) && rawPbc.length === 3
        ? [Boolean(rawPbc[0]), Boolean(rawPbc[1]), Boolean(rawPbc[2])]
        : [true, true, true]
    const computed = computeLatticeFromMatrix(matrix, pbc)
    if (computed.volume > 1e-6) {
      lattice = computed
      invLattice = invert3x3(matrix)
    }
  }

  const sites: MattervizSite[] = []
  for (let i = 0; i < positions.length; i++) {
    const rawPos = positions[i]
    const ps = particleStates[i]
    const element = ps?.chemical_symbol
    if (!isFiniteVec3(rawPos) || !element) return null
    const xyz: Vec3 = [
      rawPos[0] * METERS_TO_ANGSTROM,
      rawPos[1] * METERS_TO_ANGSTROM,
      rawPos[2] * METERS_TO_ANGSTROM,
    ]
    // Row-vector lattice convention: r = f * M => f = r * M^-1
    const abc: Vec3 = invLattice
      ? [
          xyz[0] * invLattice[0][0] +
            xyz[1] * invLattice[1][0] +
            xyz[2] * invLattice[2][0],
          xyz[0] * invLattice[0][1] +
            xyz[1] * invLattice[1][1] +
            xyz[2] * invLattice[2][1],
          xyz[0] * invLattice[0][2] +
            xyz[1] * invLattice[1][2] +
            xyz[2] * invLattice[2][2],
        ]
      : [0, 0, 0]

    sites.push({
      species: [{element, occu: 1, oxidation_state: 0}],
      abc,
      xyz,
      label: ps.label || `${element}_${i + 1}`,
      properties: {},
    })
  }

  const output = archive?.data?.outputs?.[0]
  let hasShielding = false
  let hasEfg = false

  const attachTensors = (
    records: NmrArchiveTensorRecord[] | undefined,
    propKey: 'shielding' | 'electric_field_gradient',
  ) => {
    if (!Array.isArray(records)) return false
    let attached = false
    records.forEach((rec, fallbackIdx) => {
      if (!isFiniteMatrix3x3(rec?.value)) return
      const idx = parseParticleStateIndex(rec.entity_ref) ?? fallbackIdx
      if (idx < 0 || idx >= sites.length) return
      sites[idx].properties[propKey] = rec.value
      attached = true
    })
    return attached
  }

  hasShielding = attachTensors(output?.magnetic_shieldings, 'shielding')
  hasEfg = attachTensors(
    output?.electric_field_gradients,
    'electric_field_gradient',
  )

  const tensorUnits: Record<string, string> = {}
  if (hasShielding) tensorUnits.shielding = 'ppm'
  if (hasEfg) tensorUnits.electric_field_gradient = 'a.u.'

  return {
    structure: {
      sites,
      ...(lattice ? {lattice} : {}),
      ...(Object.keys(tensorUnits).length > 0
        ? {properties: {tensor_units: tensorUnits}}
        : {}),
    },
    hasShielding,
    hasEfg,
  }
}

/**
 * Translate our shared NmrIsotopeContext selections into MatterViz's
 * `isotopes` and `quadrupole_moments` TensorLayer props so 3D EFG Cq readouts
 * match our table and MagresView 2 across the entire periodic table.
 */
export function buildMattervizIsotopeProps(
  elements: string[],
  getSelectedIsotope: (
    element: string,
  ) => {mass: string; label: string; info: IsotopeInfo} | null,
): {
  isotopes: Record<string, number>
  quadrupole_moments: Record<string, Record<number, number>>
} {
  const isotopes: Record<string, number> = {}
  const quadrupole_moments: Record<string, Record<number, number>> = {}

  for (const el of elements) {
    const entry = NMR_ISOTOPE_DATA[el]
    if (!entry) continue
    const elMoments: Record<number, number> = {}
    for (const iso of Object.values(entry.isotopes)) {
      if (iso.spin > 0.5 && iso.Q !== null && iso.Q !== 0) {
        elMoments[iso.A] = iso.Q
      }
    }
    if (Object.keys(elMoments).length > 0) {
      quadrupole_moments[el] = elMoments
    }

    const sel = getSelectedIsotope(el)
    if (sel && sel.info.spin > 0.5 && sel.info.Q !== null && sel.info.Q !== 0) {
      isotopes[el] = sel.info.A
    } else {
      const defaultQuadMass = getDefaultIsotopeMass(el, 'quadrupolar')
      const quadIso = defaultQuadMass ? entry.isotopes[defaultQuadMass] : null
      if (
        quadIso &&
        quadIso.spin > 0.5 &&
        quadIso.Q !== null &&
        quadIso.Q !== 0 &&
        !sel
      ) {
        isotopes[el] = quadIso.A
      }
    }
  }

  return {isotopes, quadrupole_moments}
}

export function parseElnReference(
  ref: string | undefined,
): {uploadId: string; entryId: string} | undefined {
  if (!ref) return undefined
  const match = ref.match(/uploads\/([^/]+)\/archive\/([^/#?]+)/)
  if (!match) return undefined
  return {uploadId: match[1], entryId: match[2]}
}

export function extractNmrEntrySummary(
  archive: NmrEntryArchive | undefined,
  index: EntryMetadataResponse,
): NmrEntryMetadataSummary {
  const mat = archive?.results?.material
  const sim = archive?.results?.method?.simulation
  const ccpnc = archive?.data?.ccpnc_metadata
  const method0 = archive?.data?.model_method?.[0]
  const ms0 = archive?.data?.model_system?.[0]

  // Space group from results.material.symmetry or model_system[0].symmetry
  const sgSym =
    mat?.symmetry?.space_group_symbol ||
    ms0?.symmetry?.[0]?.space_group_symbol
  const sgNum =
    mat?.symmetry?.space_group_number ??
    ms0?.symmetry?.[0]?.space_group_number
  const spaceGroup = sgSym
    ? sgNum
      ? `${sgSym} (#${sgNum})`
      : sgSym
    : sgNum
      ? `#${sgNum}`
      : undefined

  let lattice: MattervizLattice | undefined
  if (isFiniteMatrix3x3(ms0?.lattice_vectors)) {
    const matrix: Matrix3x3 = [
      [
        ms0.lattice_vectors[0][0] * METERS_TO_ANGSTROM,
        ms0.lattice_vectors[0][1] * METERS_TO_ANGSTROM,
        ms0.lattice_vectors[0][2] * METERS_TO_ANGSTROM,
      ],
      [
        ms0.lattice_vectors[1][0] * METERS_TO_ANGSTROM,
        ms0.lattice_vectors[1][1] * METERS_TO_ANGSTROM,
        ms0.lattice_vectors[1][2] * METERS_TO_ANGSTROM,
      ],
      [
        ms0.lattice_vectors[2][0] * METERS_TO_ANGSTROM,
        ms0.lattice_vectors[2][1] * METERS_TO_ANGSTROM,
        ms0.lattice_vectors[2][2] * METERS_TO_ANGSTROM,
      ],
    ]
    const computed = computeLatticeFromMatrix(matrix)
    if (computed.volume > 1e-6) lattice = computed
  }

  let cutoffEnergyEv: number | undefined
  let kMeshGrid: string | undefined
  for (const ns of method0?.numerical_settings ?? []) {
    for (const comp of ns.basis_set_components ?? []) {
      if (
        typeof comp.cutoff_energy === 'number' &&
        Number.isFinite(comp.cutoff_energy) &&
        comp.cutoff_energy > 0
      ) {
        cutoffEnergyEv = comp.cutoff_energy / JOULES_PER_EV
      }
    }
    const grid = ns.k_mesh?.[0]?.grid
    if (Array.isArray(grid) && grid.length === 3) {
      kMeshGrid = grid.join(' × ')
    }
  }

  const xcFunctional =
    method0?.xc?.functional_key ||
    sim?.dft?.xc_functional_names?.filter(Boolean).join(', ') ||
    undefined
  const rawLadder = method0?.jacobs_ladder || sim?.dft?.jacobs_ladder
  const jacobsLadder =
    rawLadder && rawLadder !== 'unavailable' ? rawLadder : undefined

  const extRef = ccpnc?.external_database_reference
  const rawDbName = extRef?.external_database_name?.trim()
  let externalDbLabel: string | undefined
  if (rawDbName && rawDbName.toLowerCase() !== 'n/a') {
    externalDbLabel =
      rawDbName.toLowerCase() === 'other'
        ? extRef?.external_database_name_other?.trim() || 'Other'
        : rawDbName.toUpperCase()
  }
  const externalDbCode =
    extRef?.external_database_reference_code?.trim() || undefined

  const rawLicense =
    ccpnc?.ccpnc_record?.license ||
    (archive?.metadata?.license as string | undefined) ||
    ((index as Record<string, unknown>).license as string | undefined)

  return {
    chemicalName: ccpnc?.material_properties?.chemical_name?.trim() || undefined,
    formulaHill: mat?.chemical_formula_hill || undefined,
    formulaReduced: mat?.chemical_formula_reduced || undefined,
    elements: mat?.elements ?? [],
    spaceGroup,
    lattice,
    programName: archive?.data?.program?.name || sim?.program_name || undefined,
    programVersion:
      archive?.data?.program?.version || sim?.program_version || undefined,
    xcFunctional,
    jacobsLadder,
    cutoffEnergyEv,
    kMeshGrid,
    workflowName:
      archive?.results?.method?.workflow_name ||
      archive?.workflow2?.name ||
      undefined,
    license: rawLicense || undefined,
    immutableId: ccpnc?.ccpnc_record?.immutable_id?.trim() || undefined,
    externalDbLabel,
    externalDbCode,
    doi: ccpnc?.publication_record?.doi?.trim() || undefined,
    uploaderNotes:
      ccpnc?.free_text_metadata?.uploader_author_notes?.trim() || undefined,
    structuralNotes:
      ccpnc?.free_text_metadata?.structural_descriptor_notes?.trim() ||
      undefined,
    elnTarget: parseElnReference(archive?.data?.metadata_eln_reference),
  }
}

export type SiteTensorDeviation = {
  msMaxSpreadPpm?: number
  efgMaxSpreadAu?: number
  hasWarning: boolean
}

export const MS_EIGVAL_WARN_PPM = 0.01
export const EFG_EIGVAL_WARN_AU = 1e-4

/**
 * Exact ascending eigenvalues [λ1 <= λ2 <= λ3] of the symmetric part
 * 0.5 * (T + T^T) of a 3x3 real tensor using Smith's (1961) closed-form
 * trigonometric algorithm.
 */
export function symmetricEigenvalues3x3(
  tensor: Matrix3x3,
): [number, number, number] {
  const a00 = tensor[0][0]
  const a11 = tensor[1][1]
  const a22 = tensor[2][2]
  const a01 = 0.5 * (tensor[0][1] + tensor[1][0])
  const a02 = 0.5 * (tensor[0][2] + tensor[2][0])
  const a12 = 0.5 * (tensor[1][2] + tensor[2][1])

  const p1 = a01 * a01 + a02 * a02 + a12 * a12
  if (p1 === 0) {
    const sorted = [a00, a11, a22].toSorted((x, y) => x - y)
    return [sorted[0], sorted[1], sorted[2]]
  }

  const q = (a00 + a11 + a22) / 3
  const d0 = a00 - q
  const d1 = a11 - q
  const d2 = a22 - q
  const p2 = d0 * d0 + d1 * d1 + d2 * d2 + 2 * p1
  const p = Math.sqrt(p2 / 6)
  if (p === 0) {
    return [q, q, q]
  }

  const invP = 1 / p
  const b00 = d0 * invP
  const b11 = d1 * invP
  const b22 = d2 * invP
  const b01 = a01 * invP
  const b02 = a02 * invP
  const b12 = a12 * invP

  const detB =
    b00 * (b11 * b22 - b12 * b12) -
    b01 * (b01 * b22 - b12 * b02) +
    b02 * (b01 * b12 - b11 * b02)
  const r = Math.max(-1, Math.min(1, detB / 2))
  const phi = Math.acos(r) / 3

  const eig3 = q + 2 * p * Math.cos(phi)
  const eig1 = q + 2 * p * Math.cos(phi + (2 * Math.PI) / 3)
  const eig2 = 3 * q - eig1 - eig3
  const sorted = [eig1, eig2, eig3].toSorted((x, y) => x - y)
  return [sorted[0], sorted[1], sorted[2]]
}

/**
 * Inspect per-atom 3x3 MS and EFG tensors in `archive.data.outputs[0]` across
 * every grouped site's `equivalent_atom_indices` and report the max spread in
 * sorted symmetric eigenvalues. Flags grouped sites whose eigenvalues deviate
 * beyond `MS_EIGVAL_WARN_PPM` or `EFG_EIGVAL_WARN_AU`.
 */
export function computeSiteEquivalenceDeviations(
  sites: RawNmrSite[],
  archive: NmrEntryArchive | undefined,
): Record<string, SiteTensorDeviation> {
  const output = archive?.data?.outputs?.[0]
  if (!output) return {}

  const indexTensors = (records: NmrArchiveTensorRecord[] | undefined) => {
    const map = new Map<number, [number, number, number]>()
    if (!Array.isArray(records)) return map
    records.forEach((rec, fallbackIdx) => {
      if (!isFiniteMatrix3x3(rec?.value)) return
      const idx = parseParticleStateIndex(rec.entity_ref) ?? fallbackIdx
      map.set(idx, symmetricEigenvalues3x3(rec.value))
    })
    return map
  }

  const msByAtom = indexTensors(output.magnetic_shieldings)
  const efgByAtom = indexTensors(output.electric_field_gradients)
  if (msByAtom.size === 0 && efgByAtom.size === 0) return {}

  const maxSpread = (list: Array<[number, number, number]>) => {
    if (list.length < 2) return undefined
    let worst = 0
    for (let k = 0; k < 3; k++) {
      let lo = Infinity
      let hi = -Infinity
      for (const eigs of list) {
        if (eigs[k] < lo) lo = eigs[k]
        if (eigs[k] > hi) hi = eigs[k]
      }
      if (hi - lo > worst) worst = hi - lo
    }
    return worst
  }

  const result: Record<string, SiteTensorDeviation> = {}
  for (let i = 0; i < sites.length; i++) {
    const site = sites[i]
    const indices = getSiteAtomIndices(site)
    if (indices.length < 2) continue

    const msEigs: Array<[number, number, number]> = []
    const efgEigs: Array<[number, number, number]> = []
    for (const atomIdx of indices) {
      const ms = msByAtom.get(atomIdx)
      if (ms) msEigs.push(ms)
      const efg = efgByAtom.get(atomIdx)
      if (efg) efgEigs.push(efg)
    }

    const msMaxSpreadPpm = maxSpread(msEigs)
    const efgMaxSpreadAu = maxSpread(efgEigs)
    const hasWarning =
      (msMaxSpreadPpm !== undefined && msMaxSpreadPpm > MS_EIGVAL_WARN_PPM) ||
      (efgMaxSpreadAu !== undefined && efgMaxSpreadAu > EFG_EIGVAL_WARN_AU)

    if (msMaxSpreadPpm !== undefined || efgMaxSpreadAu !== undefined) {
      result[getSiteKey(site, i)] = {
        msMaxSpreadPpm,
        efgMaxSpreadAu,
        hasWarning,
      }
    }
  }
  return result
}

export function getSiteKey(site: RawNmrSite, idx: number): string {
  return `${site.site_label || site.element || 'site'}:${site.atom_index ?? idx}:${idx}`
}

export function getSiteAtomIndices(site: RawNmrSite): number[] {
  if (
    Array.isArray(site.equivalent_atom_indices) &&
    site.equivalent_atom_indices.length > 0
  ) {
    return site.equivalent_atom_indices
  }
  if (typeof site.atom_index === 'number' && Number.isFinite(site.atom_index)) {
    return [site.atom_index]
  }
  return []
}

export function applyReferencing(
  msIso: number,
  referencing?: ElementReferencing,
): number {
  if (!referencing?.enabled) return msIso
  return referencing.reference + referencing.gradient * msIso
}

export function getDefaultBroadeningPpm(element: string): number {
  if (element === 'H') return 0.5
  if (element === 'C' || element === 'N' || element === 'Si' || element === 'P')
    return 2.0
  return 5.0
}

/**
 * Compute an interactive 1D stick + broadened (Lorentzian or Gaussian) NMR
 * spectrum for one element, weighted by site multiplicity.
 *
 * Peak-height normalization is used per stick so individual stick heights
 * (`multiplicity`) align visually with isolated broadened peak maxima.
 */
export function compute1DSpectrum(
  sites: Array<{site: RawNmrSite; idx: number}>,
  options: {
    lineshape: SpectrumLineshape
    broadeningPpm: number
    referencing?: ElementReferencing
    gridPoints?: number
  },
): Spectrum1DResult {
  const {lineshape, referencing, gridPoints = 600} = options
  const fwhm = Math.max(0.01, options.broadeningPpm)
  const isChemicalShift = Boolean(referencing?.enabled)

  const sticks: SpectrumStick[] = []
  for (const {site, idx} of sites) {
    const msIso = site.magnetic_shielding_isotropy
    if (msIso === null || msIso === undefined || !Number.isFinite(msIso)) {
      continue
    }
    const mult =
      typeof site.multiplicity === 'number' && site.multiplicity > 0
        ? site.multiplicity
        : 1
    sticks.push({
      siteKey: getSiteKey(site, idx),
      siteLabel: site.site_label || `${site.element || 'X'}_${idx + 1}`,
      x: applyReferencing(msIso, referencing),
      y: mult,
      msIso,
      multiplicity: mult,
      chemicalGroup: site.chemical_group || '',
      atomTypes: site.atom_types || [],
      atomIndices: getSiteAtomIndices(site),
    })
  }

  if (sticks.length === 0) {
    return {xGrid: [], yCurve: [], sticks: [], isChemicalShift}
  }

  if (lineshape === 'sticks') {
    return {xGrid: [], yCurve: [], sticks, isChemicalShift}
  }

  let xMin = Infinity
  let xMax = -Infinity
  for (const s of sticks) {
    if (s.x < xMin) xMin = s.x
    if (s.x > xMax) xMax = s.x
  }
  const span = xMax - xMin
  const pad = Math.max(5 * fwhm, 0.12 * span, 2)
  const start = xMin - pad
  const end = xMax + pad
  const n = Math.max(64, gridPoints)
  const step = (end - start) / (n - 1)

  const xGrid = new Array<number>(n)
  const yCurve = new Array<number>(n)

  if (lineshape === 'lorentzian') {
    const gamma = fwhm / 2
    const gammaSq = gamma * gamma
    for (let i = 0; i < n; i++) {
      const x = start + i * step
      xGrid[i] = x
      let sum = 0
      for (const s of sticks) {
        const dx = x - s.x
        sum += (s.y * gammaSq) / (dx * dx + gammaSq)
      }
      yCurve[i] = sum
    }
  } else {
    // Gaussian: FWHM = 2 * sqrt(2 ln 2) * sigma
    const sigma = fwhm / (2 * Math.sqrt(2 * Math.LN2))
    const invTwoSigmaSq = 1 / (2 * sigma * sigma)
    for (let i = 0; i < n; i++) {
      const x = start + i * step
      xGrid[i] = x
      let sum = 0
      for (const s of sticks) {
        const dx = x - s.x
        sum += s.y * Math.exp(-dx * dx * invTwoSigmaSq)
      }
      yCurve[i] = sum
    }
  }

  return {xGrid, yCurve, sticks, isChemicalShift}
}
