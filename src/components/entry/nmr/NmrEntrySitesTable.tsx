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
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from '@mui/material'
import React, {useMemo, useState} from 'react'

import {CardHeader} from '../../cards/CardHeader'
import {DownloadIcon, WarningIcon} from '../../misc/icons'
import {describeAtomType, describeChemicalGroup} from '../../search/nmr/dlfGlossary'
import {
  computeCqMHz,
  formatSpin,
  useNmrIsotopes,
} from '../../search/nmr/nmrIsotopes'
import type {RawNmrSite} from '../../search/nmr/nmrSiteMatcher'
import {
  type ElementReferencing,
  type SiteTensorDeviation,
  applyReferencing,
  getSiteAtomIndices,
  getSiteKey,
} from './nmrArchiveAdapter'

type EntrySiteRow = {
  siteKey: string
  siteLabel: string
  element: string
  isotopeLabel: string
  isotopeSpin: string
  multiplicity: number
  atomIndices: number[]
  chemicalGroup: string
  atomTypes: string[]
  msIso?: number
  shiftOrShielding?: number
  isReferenced: boolean
  msAniso?: number
  msSpan?: number
  msSkew?: number
  efgVzz?: number
  efgCqMHz?: number | null
  efgEta?: number
}

type SortKey =
  | 'siteLabel'
  | 'element'
  | 'multiplicity'
  | 'chemicalGroup'
  | 'shiftOrShielding'
  | 'msSpan'
  | 'msSkew'
  | 'msAniso'
  | 'efgVzz'
  | 'efgCqMHz'
  | 'efgEta'

function formatNum(val: number | null | undefined, digits = 2): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—'
  return val.toFixed(digits)
}

function downloadEntrySitesCsv(rows: EntrySiteRow[], entryId: string): void {
  const headers = [
    'site_label',
    'element',
    'isotope',
    'multiplicity',
    'atom_indices',
    'chemical_group',
    'atom_types',
    'ms_isotropy_ppm',
    'chemical_shift_ppm',
    'ms_anisotropy_ppm',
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
    return s.includes(',') ||
      s.includes('"') ||
      s.includes('\n') ||
      s.includes('\r')
      ? `"${s.replace(/"/g, '""')}"`
      : s
  }
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        esc(r.siteLabel, true),
        esc(r.element, true),
        esc(r.isotopeLabel, true),
        esc(r.multiplicity),
        esc(r.atomIndices.join(';')),
        esc(r.chemicalGroup, true),
        esc(r.atomTypes.join(';'), true),
        esc(r.msIso ?? ''),
        esc(r.isReferenced ? (r.shiftOrShielding ?? '') : ''),
        esc(r.msAniso ?? ''),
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
  a.download = `nmr_sites_${entryId}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export type NmrEntrySitesTableProps = {
  entryId: string
  sites: RawNmrSite[]
  selectedElement: string
  selectedSiteKey: string | null
  onSelectSite: (siteKey: string | null) => void
  onOpenIsotopeSettings: () => void
  referencingByElement: Record<string, ElementReferencing>
  deviationsBySiteKey?: Record<string, SiteTensorDeviation>
}

function formatDeviationTooltip(dev: SiteTensorDeviation): string {
  const parts: string[] = []
  if (dev.msMaxSpreadPpm !== undefined && dev.msMaxSpreadPpm > 0) {
    parts.push(`MS eigenvalue spread: ${dev.msMaxSpreadPpm.toFixed(3)} ppm`)
  }
  if (dev.efgMaxSpreadAu !== undefined && dev.efgMaxSpreadAu > 0) {
    parts.push(`EFG eigenvalue spread: ${dev.efgMaxSpreadAu.toFixed(4)} a.u.`)
  }
  return `Grouped equivalent atoms show tensor eigenvalue deviation (${parts.join('; ')}). Check symmetry, SCF convergence, or k-point mesh.`
}

export const NmrEntrySitesTable: React.FC<NmrEntrySitesTableProps> = ({
  entryId,
  sites,
  selectedElement,
  selectedSiteKey,
  onSelectSite,
  onOpenIsotopeSettings,
  referencingByElement,
  deviationsBySiteKey,
}) => {
  const {overrides, getSelectedIsotope} = useNmrIsotopes()
  const [filterToElement, setFilterToElement] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('element')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const rows = useMemo<EntrySiteRow[]>(() => {
    const out: EntrySiteRow[] = []
    sites.forEach((site, idx) => {
      const el = site.element || ''
      if (filterToElement && selectedElement && el !== selectedElement) return
      const iso = el ? getSelectedIsotope(el) : null
      const cq = computeCqMHz(site.efg_vzz, iso?.info)
      const ref = referencingByElement[el]
      const msIso = site.magnetic_shielding_isotropy
      const isReferenced = Boolean(ref?.enabled && msIso !== undefined)
      out.push({
        siteKey: getSiteKey(site, idx),
        siteLabel: site.site_label || `${el}${idx + 1}`,
        element: el,
        isotopeLabel: iso?.label || el,
        isotopeSpin: iso ? formatSpin(iso.info.spin) : '',
        multiplicity: site.multiplicity ?? 1,
        atomIndices: getSiteAtomIndices(site),
        chemicalGroup: site.chemical_group || '',
        atomTypes: site.atom_types || [],
        msIso,
        shiftOrShielding:
          msIso !== undefined ? applyReferencing(msIso, ref) : undefined,
        isReferenced,
        msAniso: site.magnetic_shielding_anisotropy,
        msSpan: site.magnetic_shielding_span,
        msSkew: site.magnetic_shielding_skew,
        efgVzz: site.efg_vzz,
        efgCqMHz: cq,
        efgEta: site.efg_asymmetry,
      })
    })
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    sites,
    filterToElement,
    selectedElement,
    getSelectedIsotope,
    overrides,
    referencingByElement,
  ])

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
          : String(va).localeCompare(String(vb), undefined, {numeric: true})
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [rows, sortKey, sortDir])

  const anyReferenced = useMemo(
    () => rows.some((r) => r.isReferenced),
    [rows],
  )
  const hasAtomTyping = useMemo(
    () => rows.some((r) => Boolean(r.chemicalGroup) || r.atomTypes.length > 0),
    [rows],
  )
  const deviationWarningCount = useMemo(
    () =>
      rows.filter((r) => Boolean(deviationsBySiteKey?.[r.siteKey]?.hasWarning))
        .length,
    [rows, deviationsBySiteKey],
  )

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  return (
    <Card variant='outlined'>
      <CardHeader
        title={`Per-Site NMR Summary (${rows.length} unique site${rows.length === 1 ? '' : 's'})`}
        actions={
          <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5}}>
            {selectedElement && (
              <FormControlLabel
                sx={{m: 0}}
                control={
                  <Switch
                    size='small'
                    checked={filterToElement}
                    onChange={(e) => setFilterToElement(e.target.checked)}
                  />
                }
                label={
                  <Typography variant='caption'>
                    Only {selectedElement}
                  </Typography>
                }
              />
            )}
            <Button
              size='small'
              variant='outlined'
              startIcon={<DownloadIcon />}
              disabled={sortedRows.length === 0}
              onClick={() => downloadEntrySitesCsv(sortedRows, entryId)}
            >
              Export CSV
            </Button>
          </Box>
        }
      />
      <CardContent sx={{p: 0, '&:last-child': {pb: 0}}}>
        {deviationWarningCount > 0 && (
          <Alert severity='warning' sx={{borderRadius: 0}}>
            {deviationWarningCount} grouped equivalent site
            {deviationWarningCount === 1 ? '' : 's'} show
            {deviationWarningCount === 1 ? 's' : ''} MS or EFG tensor eigenvalue
            deviation across symmetry-equivalent atoms (hover the warning icon
            in Mult. for exact spreads).
          </Alert>
        )}
        <TableContainer sx={{maxHeight: 520}}>
          <Table
            size='small'
            stickyHeader
            sx={{
              '& .MuiTableCell-root': {
                px: 1,
                py: 0.75,
                whiteSpace: 'nowrap',
              },
            }}
          >
            <TableHead>
              <TableRow>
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
                {hasAtomTyping && (
                  <>
                    <TableCell>
                      <TableSortLabel
                        active={sortKey === 'chemicalGroup'}
                        direction={
                          sortKey === 'chemicalGroup' ? sortDir : 'asc'
                        }
                        onClick={() => handleSort('chemicalGroup')}
                      >
                        Chemical Group
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Atom Types</TableCell>
                  </>
                )}
                <TableCell align='right'>
                  <TableSortLabel
                    active={sortKey === 'shiftOrShielding'}
                    direction={
                      sortKey === 'shiftOrShielding' ? sortDir : 'asc'
                    }
                    onClick={() => handleSort('shiftOrShielding')}
                  >
                    <span>
                      {anyReferenced ? 'δ / σ' : 'σ'}
                      <sub>iso</sub> (ppm)
                    </span>
                  </TableSortLabel>
                </TableCell>
                <TableCell align='right'>
                  <TableSortLabel
                    active={sortKey === 'msSpan'}
                    direction={sortKey === 'msSpan' ? sortDir : 'asc'}
                    onClick={() => handleSort('msSpan')}
                  >
                    Ω (ppm)
                  </TableSortLabel>
                </TableCell>
                <TableCell align='right'>
                  <TableSortLabel
                    active={sortKey === 'msSkew'}
                    direction={sortKey === 'msSkew' ? sortDir : 'asc'}
                    onClick={() => handleSort('msSkew')}
                  >
                    κ
                  </TableSortLabel>
                </TableCell>
                <TableCell align='right'>
                  <TableSortLabel
                    active={sortKey === 'msAniso'}
                    direction={sortKey === 'msAniso' ? sortDir : 'asc'}
                    onClick={() => handleSort('msAniso')}
                  >
                    Δσ (ppm)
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
                  <Tooltip title='Computed from Vzz using your configured isotope. Click any isotope chip to change.'>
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
              {sortedRows.map((row) => {
                const isSelected = row.siteKey === selectedSiteKey
                return (
                  <TableRow
                    key={row.siteKey}
                    hover
                    selected={isSelected}
                    onClick={() =>
                      onSelectSite(isSelected ? null : row.siteKey)
                    }
                    sx={{cursor: 'pointer'}}
                  >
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
                          variant='outlined'
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation()
                            onOpenIsotopeSettings()
                          }}
                          sx={{cursor: 'pointer'}}
                        />
                      </Tooltip>
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.5,
                        }}
                      >
                        {row.multiplicity}×
                        {deviationsBySiteKey?.[row.siteKey]?.hasWarning && (
                          <Tooltip
                            title={formatDeviationTooltip(
                              deviationsBySiteKey[row.siteKey],
                            )}
                          >
                            <WarningIcon
                              fontSize='small'
                              color='warning'
                              sx={{fontSize: 16}}
                            />
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                    {hasAtomTyping && (
                      <>
                        <TableCell>
                          {row.chemicalGroup ? (
                            (() => {
                              const info = describeChemicalGroup(
                                row.chemicalGroup,
                              )
                              return (
                                <Tooltip title={info.description}>
                                  <Chip
                                    size='small'
                                    label={info.label}
                                    variant='outlined'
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
                          <Box
                            sx={{display: 'flex', gap: 0.5, flexWrap: 'wrap'}}
                          >
                            {row.atomTypes.length > 0 ? (
                              row.atomTypes.map((tag) => {
                                const info = describeAtomType(tag)
                                return (
                                  <Tooltip key={tag} title={info.description}>
                                    <Chip
                                      size='small'
                                      label={info.label}
                                      variant='outlined'
                                    />
                                  </Tooltip>
                                )
                              })
                            ) : (
                              <Typography
                                variant='caption'
                                color='text.disabled'
                              >
                                —
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                      </>
                    )}
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {row.isReferenced ? (
                        <Tooltip
                          title={`Referenced δ_iso (raw σ_iso = ${formatNum(row.msIso, 2)} ppm)`}
                        >
                          <span>{formatNum(row.shiftOrShielding, 2)}*</span>
                        </Tooltip>
                      ) : (
                        formatNum(row.msIso, 2)
                      )}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {formatNum(row.msSpan, 2)}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {formatNum(row.msSkew, 3)}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {formatNum(row.msAniso, 2)}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {formatNum(row.efgVzz, 4)}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {row.efgCqMHz !== null && row.efgCqMHz !== undefined ? (
                        formatNum(row.efgCqMHz, 3)
                      ) : (
                        <Tooltip
                          title={`${row.isotopeLabel} has spin I=${row.isotopeSpin} (not quadrupolar). Switch isotope in Isotope Settings to see Cq.`}
                        >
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
      </CardContent>
    </Card>
  )
}
