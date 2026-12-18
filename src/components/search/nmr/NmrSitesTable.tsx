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
import {
  Box,
  Button,
  Chip,
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from '@mui/material'
import {useNavigate, useRouter} from '@tanstack/react-router'
import React, {useMemo, useState} from 'react'

import {EntryResponse} from '../../../models/graphResponseModels'
import {DownloadIcon} from '../../misc/icons'
import {RowLink} from '../../table/useRowNavigation'
import {useSearchContext} from '../SearchContext'
import {describeAtomType, describeChemicalGroup} from './dlfGlossary'
import {computeCqMHz, formatSpin, useNmrIsotopes} from './nmrIsotopes'
import {
  NMR_SITES_PATH,
  RawNmrSite,
  isNestedTermActive,
  matchSiteAgainstGroups,
  normalizeSiteFilterGroups,
  toggleNestedTermFilter,
} from './nmrSiteMatcher'

export type FlattenedNmrSiteRow = {
  rowKey: string
  entryId: string
  entryLink?: RowLink
  chemicalName: string
  formula: string
  matchedGroups: number[]
  siteLabel: string
  element: string
  isotopeLabel: string
  isotopeSpin: string
  multiplicity: number
  atomIndex?: number
  equivalentAtomIndices?: number[]
  chemicalGroup: string
  atomTypes: string[]
  msIso?: number
  msAniso?: number
  msAsym?: number
  msSpan?: number
  msSkew?: number
  efgVzz?: number
  efgCqMHz?: number | null
  efgEta?: number
}

type SortKey =
  | 'chemicalName'
  | 'siteLabel'
  | 'element'
  | 'multiplicity'
  | 'chemicalGroup'
  | 'msIso'
  | 'msSpan'
  | 'msSkew'
  | 'efgVzz'
  | 'efgCqMHz'
  | 'efgEta'

function formatNum(val: number | null | undefined, digits = 2): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—'
  return val.toFixed(digits)
}

function getEntryChemicalName(entry: EntryResponse): string {
  const data = (entry as Record<string, any>).data
  const name =
    data?.ccpnc_metadata?.material_properties?.chemical_name ||
    (entry as Record<string, any>).results?.material?.chemical_formula_hill ||
    entry.entry_id ||
    ''
  return String(name)
}

function getEntryFormula(entry: EntryResponse): string {
  return String(
    (entry as Record<string, any>).results?.material?.chemical_formula_hill ||
      '',
  )
}

export function extractMatchedSites(
  entries: EntryResponse[],
  rawSectionQuery: unknown,
  getSelectedIsotope: ReturnType<typeof useNmrIsotopes>['getSelectedIsotope'],
  getRowLink?: (row: EntryResponse) => RowLink | undefined,
): {rows: FlattenedNmrSiteRow[]; groupCount: number; elements: string[]} {
  const groups = normalizeSiteFilterGroups(rawSectionQuery)
  const rows: FlattenedNmrSiteRow[] = []
  const elemSet = new Set<string>()

  for (const entry of entries) {
    const entryId = String(entry.entry_id || '')
    const chemicalName = getEntryChemicalName(entry)
    const formula = getEntryFormula(entry)
    const rawSites: RawNmrSite[] =
      (entry as Record<string, any>).results?.properties?.spectroscopic
        ?.nmr_sites || []

    rawSites.forEach((site, idx) => {
      if (site.element) elemSet.add(site.element)
      const matchedGroups = matchSiteAgainstGroups(site, groups)
      if (matchedGroups.length === 0) return

      const el = site.element || ''
      const iso = el ? getSelectedIsotope(el) : null
      const cq = computeCqMHz(site.efg_vzz, iso?.info)

      rows.push({
        rowKey: `${entryId}:${site.site_label || idx}:${idx}`,
        entryId,
        entryLink: getRowLink?.(entry),
        chemicalName,
        formula,
        matchedGroups,
        siteLabel: site.site_label || `${el}${idx + 1}`,
        element: el,
        isotopeLabel: iso?.label || el,
        isotopeSpin: iso ? formatSpin(iso.info.spin) : '',
        multiplicity: site.multiplicity ?? 1,
        atomIndex: site.atom_index,
        equivalentAtomIndices: site.equivalent_atom_indices,
        chemicalGroup: site.chemical_group || '',
        atomTypes: site.atom_types || [],
        msIso: site.magnetic_shielding_isotropy,
        msAniso: site.magnetic_shielding_anisotropy,
        msAsym: site.magnetic_shielding_asymmetry,
        msSpan: site.magnetic_shielding_span,
        msSkew: site.magnetic_shielding_skew,
        efgVzz: site.efg_vzz,
        efgCqMHz: cq,
        efgEta: site.efg_asymmetry,
      })
    })
  }

  return {
    rows,
    groupCount: groups.length,
    elements: Array.from(elemSet).sort(),
  }
}

function downloadCsv(rows: FlattenedNmrSiteRow[]): void {
  const headers = [
    'entry_id',
    'chemical_name',
    'formula',
    'site_label',
    'element',
    'isotope',
    'multiplicity',
    'atom_index',
    'equivalent_atom_indices',
    'chemical_group',
    'atom_types',
    'matched_groups',
    'ms_isotropy_ppm',
    'ms_anisotropy_ppm',
    'ms_asymmetry',
    'ms_span_ppm',
    'ms_skew',
    'efg_vzz_au',
    'efg_cq_mhz',
    'efg_eta',
  ]
  const esc = (v: unknown, guardFormula = false) => {
    let s = v === null || v === undefined ? '' : String(v)
    if (guardFormula && /^[=+\-@\t\r]/.test(s)) {
      s = `'${s}`
    }
    return s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')
      ? `"${s.replace(/"/g, '""')}"`
      : s
  }
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        esc(r.entryId, true),
        esc(r.chemicalName, true),
        esc(r.formula, true),
        esc(r.siteLabel, true),
        esc(r.element, true),
        esc(r.isotopeLabel, true),
        esc(r.multiplicity),
        esc(r.atomIndex ?? ''),
        esc((r.equivalentAtomIndices || []).join(';')),
        esc(r.chemicalGroup, true),
        esc(r.atomTypes.join(';'), true),
        esc(r.matchedGroups.filter((g) => g > 0).join(';')),
        esc(r.msIso ?? ''),
        esc(r.msAniso ?? ''),
        esc(r.msAsym ?? ''),
        esc(r.msSpan ?? ''),
        esc(r.msSkew ?? ''),
        esc(r.efgVzz ?? ''),
        esc(r.efgCqMHz ?? ''),
        esc(r.efgEta ?? ''),
      ].join(','),
    ),
  ]
  const blob = new Blob([lines.join('\n')], {type: 'text/csv;charset=utf-8'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'matched_nmr_sites.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export type NmrSitesTableProps = {
  rows: FlattenedNmrSiteRow[]
  groupCount: number
  onOpenIsotopeSettings: () => void
}

export const NmrSitesTable: React.FC<NmrSitesTableProps> = ({
  rows,
  groupCount,
  onOpenIsotopeSettings,
}) => {
  const router = useRouter()
  const navigate = useNavigate()
  const {useFilterState} = useSearchContext()
  const [nmrSitesFilter, setNmrSitesFilter] = useFilterState(NMR_SITES_PATH)
  const [sortKey, setSortKey] = useState<SortKey>('msIso')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(50)

  const handleToggleTagFilter = (
    field: 'chemical_group' | 'atom_types',
    value: string,
  ) => {
    setNmrSitesFilter(toggleNestedTermFilter(nmrSitesFilter, field, value))
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sortedRows = useMemo(() => {
    const copy = [...rows]
    copy.sort((a, b) => {
      const va = a[sortKey]
      const vb = b[sortKey]
      if (va == null && vb == null) return 0
      if (va == null) return 1
      if (vb == null) return -1
      const cmp =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb))
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [rows, sortKey, sortDir])

  const maxPage = Math.max(0, Math.ceil(sortedRows.length / rowsPerPage) - 1)
  const effectivePage = Math.min(page, maxPage)

  const pageRows = useMemo(
    () =>
      sortedRows.slice(
        effectivePage * rowsPerPage,
        (effectivePage + 1) * rowsPerPage,
      ),
    [sortedRows, effectivePage, rowsPerPage],
  )

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant='body2' color='text.secondary'>
          Showing <strong>{rows.length}</strong> matched site
          {rows.length === 1 ? '' : 's'} from the current page of entries
        </Typography>
        <Button
          size='small'
          startIcon={<DownloadIcon />}
          variant='outlined'
          disabled={rows.length === 0}
          onClick={() => downloadCsv(sortedRows)}
        >
          Export Sites CSV
        </Button>
      </Box>

      <TableContainer sx={{maxHeight: 620}}>
        <Table size='small' stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={sortKey === 'chemicalName'}
                  direction={sortKey === 'chemicalName' ? sortDir : 'asc'}
                  onClick={() => handleSort('chemicalName')}
                >
                  Entry
                </TableSortLabel>
              </TableCell>
              {groupCount > 1 && <TableCell>Match</TableCell>}
              <TableCell>
                <TableSortLabel
                  active={sortKey === 'siteLabel'}
                  direction={sortKey === 'siteLabel' ? sortDir : 'asc'}
                  onClick={() => handleSort('siteLabel')}
                >
                  Site
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortKey === 'element'}
                  direction={sortKey === 'element' ? sortDir : 'asc'}
                  onClick={() => handleSort('element')}
                >
                  Isotope
                </TableSortLabel>
              </TableCell>
              <TableCell align='right'>
                <TableSortLabel
                  active={sortKey === 'multiplicity'}
                  direction={sortKey === 'multiplicity' ? sortDir : 'asc'}
                  onClick={() => handleSort('multiplicity')}
                >
                  Mult.
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortKey === 'chemicalGroup'}
                  direction={sortKey === 'chemicalGroup' ? sortDir : 'asc'}
                  onClick={() => handleSort('chemicalGroup')}
                >
                  Chemical Group
                </TableSortLabel>
              </TableCell>
              <TableCell>Atom Types</TableCell>
              <TableCell align='right'>
                <TableSortLabel
                  active={sortKey === 'msIso'}
                  direction={sortKey === 'msIso' ? sortDir : 'asc'}
                  onClick={() => handleSort('msIso')}
                >
                  <span>
                    σ<sub>iso</sub> (ppm)
                  </span>
                </TableSortLabel>
              </TableCell>
              <TableCell align='right'>
                <TableSortLabel
                  active={sortKey === 'msSpan'}
                  direction={sortKey === 'msSpan' ? sortDir : 'asc'}
                  onClick={() => handleSort('msSpan')}
                >
                  <span>Ω (ppm)</span>
                </TableSortLabel>
              </TableCell>
              <TableCell align='right'>
                <TableSortLabel
                  active={sortKey === 'msSkew'}
                  direction={sortKey === 'msSkew' ? sortDir : 'asc'}
                  onClick={() => handleSort('msSkew')}
                >
                  <span>κ</span>
                </TableSortLabel>
              </TableCell>
              <TableCell align='right'>
                <TableSortLabel
                  active={sortKey === 'efgVzz'}
                  direction={sortKey === 'efgVzz' ? sortDir : 'asc'}
                  onClick={() => handleSort('efgVzz')}
                >
                  <span>
                    V<sub>zz</sub> (a.u.)
                  </span>
                </TableSortLabel>
              </TableCell>
              <TableCell align='right'>
                <Tooltip title='Computed from Vzz using your configured isotope. Click Isotopes to change.'>
                  <TableSortLabel
                    active={sortKey === 'efgCqMHz'}
                    direction={sortKey === 'efgCqMHz' ? sortDir : 'asc'}
                    onClick={() => handleSort('efgCqMHz')}
                  >
                    <span>
                      C<sub>Q</sub> (MHz)
                    </span>
                  </TableSortLabel>
                </Tooltip>
              </TableCell>
              <TableCell align='right'>
                <TableSortLabel
                  active={sortKey === 'efgEta'}
                  direction={sortKey === 'efgEta' ? sortDir : 'asc'}
                  onClick={() => handleSort('efgEta')}
                >
                  <span>
                    η<sub>Q</sub>
                  </span>
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pageRows.map((row) => {
              const resolvedHref = row.entryLink
                ? router.buildLocation(row.entryLink).href
                : undefined
              return (
              <TableRow key={row.rowKey} hover>
                <TableCell>
                  <Link
                    href={resolvedHref}
                    underline='hover'
                    sx={{fontWeight: 500, cursor: 'pointer'}}
                    onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                      if (
                        !row.entryLink ||
                        event.button !== 0 ||
                        event.ctrlKey ||
                        event.metaKey ||
                        event.shiftKey ||
                        event.altKey
                      ) {
                        return
                      }
                      event.preventDefault()
                      void navigate(row.entryLink)
                    }}
                  >
                    {row.chemicalName}
                  </Link>
                  {row.formula && row.formula !== row.chemicalName && (
                    <Typography
                      variant='caption'
                      color='text.secondary'
                      display='block'
                    >
                      {row.formula}
                    </Typography>
                  )}
                </TableCell>
                {groupCount > 1 && (
                  <TableCell>
                    <Box sx={{display: 'flex', gap: 0.5, flexWrap: 'wrap'}}>
                      {row.matchedGroups
                        .filter((g) => g > 0)
                        .map((g) => (
                          <Chip
                            key={g}
                            size='small'
                            label={`Site ${g}`}
                            color={g === 1 ? 'primary' : 'secondary'}
                            variant='outlined'
                          />
                        ))}
                    </Box>
                  </TableCell>
                )}
                <TableCell sx={{fontFamily: 'monospace', fontWeight: 600}}>
                  {row.siteLabel}
                </TableCell>
                <TableCell>
                  <Tooltip
                    title={`Active isotope: ${row.isotopeLabel} (I=${row.isotopeSpin}). Click to configure isotopes.`}
                  >
                    <Chip
                      size='small'
                      label={row.isotopeLabel}
                      onClick={onOpenIsotopeSettings}
                      variant='outlined'
                      sx={{cursor: 'pointer'}}
                    />
                  </Tooltip>
                </TableCell>
                <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                  {row.multiplicity}×
                </TableCell>
                <TableCell>
                  {row.chemicalGroup ? (
                    (() => {
                      const info = describeChemicalGroup(row.chemicalGroup)
                      const active = isNestedTermActive(
                        nmrSitesFilter,
                        'chemical_group',
                        row.chemicalGroup,
                      )
                      return (
                        <Tooltip
                          title={`${info.description} — ${active ? 'Click to remove filter' : 'Click to filter by this chemical group'}`}
                        >
                          <Chip
                            size='small'
                            label={info.label}
                            color={active ? 'primary' : 'default'}
                            variant={active ? 'filled' : 'outlined'}
                            onClick={() =>
                              handleToggleTagFilter(
                                'chemical_group',
                                row.chemicalGroup,
                              )
                            }
                            sx={{cursor: 'pointer'}}
                          />
                        </Tooltip>
                      )
                    })()
                  ) : (
                    <Typography variant='caption' color='text.disabled'>
                      —
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Box sx={{display: 'flex', gap: 0.5, flexWrap: 'wrap'}}>
                    {row.atomTypes.length > 0 ? (
                      row.atomTypes.map((tag) => {
                        const info = describeAtomType(tag)
                        const active = isNestedTermActive(
                          nmrSitesFilter,
                          'atom_types',
                          tag,
                        )
                        return (
                          <Tooltip
                            key={tag}
                            title={`${info.description} — ${active ? 'Click to remove filter' : 'Click to filter by this atom type'}`}
                          >
                            <Chip
                              size='small'
                              label={info.label}
                              color={active ? 'primary' : 'default'}
                              variant={active ? 'filled' : 'outlined'}
                              onClick={() =>
                                handleToggleTagFilter('atom_types', tag)
                              }
                              sx={{cursor: 'pointer'}}
                            />
                          </Tooltip>
                        )
                      })
                    ) : (
                      <Typography variant='caption' color='text.disabled'>
                        —
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                  {formatNum(row.msIso, 2)}
                </TableCell>
                <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                  {formatNum(row.msSpan, 2)}
                </TableCell>
                <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                  {formatNum(row.msSkew, 3)}
                </TableCell>
                <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                  {formatNum(row.efgVzz, 4)}
                </TableCell>
                <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                  {row.efgCqMHz !== null && row.efgCqMHz !== undefined ? (
                    formatNum(row.efgCqMHz, 3)
                  ) : (
                    <Tooltip title={`${row.isotopeLabel} has spin I=${row.isotopeSpin} (not quadrupolar). Switch isotope (e.g. ²H) in Isotope Settings to see Cq.`}>
                      <span>—</span>
                    </Tooltip>
                  )}
                </TableCell>
                <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                  {formatNum(row.efgEta, 3)}
                </TableCell>
              </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component='div'
        count={rows.length}
        page={effectivePage}
        onPageChange={(_: unknown, p: number) => setPage(p)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setRowsPerPage(parseInt(e.target.value, 10))
          setPage(0)
        }}
        rowsPerPageOptions={[25, 50, 100, 250]}
      />
    </Box>
  )
}
