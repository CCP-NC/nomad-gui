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
import {isPlainObject} from 'lodash-es'

import {Quantity} from '../../../legacy/components/units/Quantity'

export const NMR_SITES_PATH = 'results.properties.spectroscopic.nmr_sites'

export type RawNmrSite = {
  element?: string
  site_label?: string
  atom_index?: number
  equivalent_atom_indices?: number[]
  multiplicity?: number
  chemical_group?: string
  atom_types?: string[]
  magnetic_shielding_isotropy?: number
  magnetic_shielding_anisotropy?: number
  magnetic_shielding_reduced_anisotropy?: number
  magnetic_shielding_asymmetry?: number
  magnetic_shielding_span?: number
  magnetic_shielding_skew?: number
  efg_vzz?: number
  efg_cq?: number
  efg_cq_isotope?: string
  efg_asymmetry?: number
}

const STORAGE_UNITS: Record<string, string> = {
  magnetic_shielding_isotropy: 'ppm',
  magnetic_shielding_anisotropy: 'ppm',
  magnetic_shielding_reduced_anisotropy: 'ppm',
  magnetic_shielding_span: 'ppm',
  efg_vzz: 'a_u_efg',
  efg_cq: 'MHz',
}

function toNumericBound(val: unknown, fieldName: string): number | undefined {
  if (val === null || val === undefined) return undefined
  if (val instanceof Quantity) {
    const unit = STORAGE_UNITS[fieldName] || 'dimensionless'
    try {
      return Number(val.to(unit).value())
    } catch {
      return Number(val.value())
    }
  }
  const num = Number(val)
  return Number.isFinite(num) ? num : undefined
}

function matchesFilterValue(
  siteVal: unknown,
  filterVal: unknown,
  fieldName: string,
): boolean {
  if (filterVal === null || filterVal === undefined) return true

  // Set or Array -> terms filter (match if siteVal matches any/all selected terms)
  if (filterVal instanceof Set || Array.isArray(filterVal)) {
    const terms = Array.from(filterVal)
    if (terms.length === 0) return true
    if (Array.isArray(siteVal)) {
      return terms.some((t) => siteVal.includes(t))
    }
    return terms.includes(siteVal)
  }

  // Range object {gte, gt, lte, lt}
  if (isPlainObject(filterVal)) {
    const range = filterVal as Record<string, unknown>
    if (typeof siteVal !== 'number' || !Number.isFinite(siteVal)) return false
    const gte = toNumericBound(range.gte, fieldName)
    const gt = toNumericBound(range.gt, fieldName)
    const lte = toNumericBound(range.lte, fieldName)
    const lt = toNumericBound(range.lt, fieldName)
    if (gte !== undefined && siteVal < gte) return false
    if (gt !== undefined && siteVal <= gt) return false
    if (lte !== undefined && siteVal > lte) return false
    if (lt !== undefined && siteVal >= lt) return false
    return true
  }

  // Scalar equality
  if (Array.isArray(siteVal)) return siteVal.includes(filterVal)
  return siteVal === filterVal
}

export function normalizeSiteFilterGroups(
  rawSectionQuery: unknown,
): Array<Record<string, unknown>> {
  if (!rawSectionQuery) return []
  const list = Array.isArray(rawSectionQuery)
    ? rawSectionQuery
    : isPlainObject(rawSectionQuery)
      ? [rawSectionQuery]
      : []
  return list.filter((group): group is Record<string, unknown> => {
    if (!isPlainObject(group)) return false
    return Object.values(group as Record<string, unknown>).some((v) => {
      if (v === null || v === undefined) return false
      if (v instanceof Set) return v.size > 0
      if (Array.isArray(v)) return v.length > 0
      if (isPlainObject(v)) return Object.keys(v as object).length > 0
      return true
    })
  })
}

/**
 * Returns the 1-based site group numbers (e.g. [1] or [1, 2]) that this site matches.
 * If no site filter groups are active, returns [0] meaning "unfiltered (all sites)".
 */
export function matchSiteAgainstGroups(
  site: RawNmrSite,
  groups: Array<Record<string, unknown>>,
): number[] {
  if (groups.length === 0) return [0]
  const matched: number[] = []
  groups.forEach((group, idx) => {
    const ok = Object.entries(group).every(([field, fval]) =>
      matchesFilterValue(
        (site as Record<string, unknown>)[field],
        fval,
        field,
      ),
    )
    if (ok) matched.push(idx + 1)
  })
  return matched
}

/**
 * Check whether `value` is currently selected for `field` (e.g. 'chemical_group'
 * or 'atom_types') in any active NMR Site nested filter group.
 */
export function isNestedTermActive(
  rawSectionQuery: unknown,
  field: string,
  value: string,
): boolean {
  const groups = normalizeSiteFilterGroups(rawSectionQuery)
  for (const group of groups) {
    const current = group[field]
    if (current instanceof Set && current.has(value)) return true
    if (Array.isArray(current) && current.includes(value)) return true
    if (current === value) return true
  }
  return false
}

/**
 * Toggle a term filter (`chemical_group` or `atom_types`) on the active NMR Site
 * nested query without clobbering other active fields or additional site groups.
 */
export function toggleNestedTermFilter(
  rawSectionQuery: unknown,
  field: string,
  value: string,
): Record<string, unknown> | Array<Record<string, unknown>> | undefined {
  const wasArray = Array.isArray(rawSectionQuery)
  const rawGroups: Array<Record<string, unknown>> = wasArray
    ? rawSectionQuery.filter(isPlainObject).map((g) => ({...g}))
    : isPlainObject(rawSectionQuery)
      ? [{...(rawSectionQuery as Record<string, unknown>)}]
      : [{}]

  const groups = rawGroups.length > 0 ? rawGroups : [{}]
  const target = {...groups[0]}
  const existing = target[field]
  const nextSet = new Set<string>(
    existing instanceof Set
      ? Array.from(existing).map(String)
      : Array.isArray(existing)
        ? existing.map(String)
        : existing != null
          ? [String(existing)]
          : [],
  )

  if (nextSet.has(value)) {
    nextSet.delete(value)
  } else {
    nextSet.add(value)
  }

  if (nextSet.size > 0) {
    target[field] = nextSet
  } else {
    delete target[field]
  }
  groups[0] = target

  const nonEmpty = normalizeSiteFilterGroups(groups)
  if (nonEmpty.length === 0) return undefined
  if (wasArray && nonEmpty.length > 1) return nonEmpty
  return nonEmpty[0]
}
