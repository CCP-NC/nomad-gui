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
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import React, {useMemo, useState} from 'react'

import {
  NMR_ISOTOPE_DATA,
  formatSpin,
  gammaToMHzPerT,
  getDefaultIsotopeMass,
  getNmrActiveIsotopes,
  useNmrIsotopes,
} from './nmrIsotopes'

export type NmrIsotopeSettingsDialogProps = {
  open: boolean
  onClose: () => void
  /** Elements present in the currently loaded results (for quick filtering) */
  activeElements?: string[]
}

export const NmrIsotopeSettingsDialog: React.FC<
  NmrIsotopeSettingsDialogProps
> = ({open, onClose, activeElements = []}) => {
  const {overrides, getSelectedIsotope, setElementIsotope, applyPreset} =
    useNmrIsotopes()
  const [search, setSearch] = useState('')
  const [onlyActive, setOnlyActive] = useState(activeElements.length > 0)

  const activeSet = useMemo(() => new Set(activeElements), [activeElements])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return Object.values(NMR_ISOTOPE_DATA)
      .filter((entry) => entry.Z > 0 && getNmrActiveIsotopes(entry.symbol).length > 0)
      .filter((entry) => {
        if (onlyActive && activeSet.size > 0 && !activeSet.has(entry.symbol)) {
          return false
        }
        if (!q) return true
        return (
          entry.symbol.toLowerCase().includes(q) ||
          String(entry.Z) === q
        )
      })
      .sort((a, b) => a.Z - b.Z)
  }, [search, onlyActive, activeSet])

  const customCount = Object.keys(overrides).length

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle sx={{pb: 1}}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Typography variant='h6' component='span'>
            NMR Isotope Settings
          </Typography>
          {customCount > 0 && (
            <Chip
              size='small'
              color='primary'
              label={`${customCount} custom override${customCount === 1 ? '' : 's'}`}
            />
          )}
        </Box>
        <Typography variant='body2' color='text.secondary' sx={{mt: 0.5}}>
          Configure the isotope assumed for each element. Changing an isotope
          immediately updates nuclear parameters (spin I, gyromagnetic ratio γ,
          quadrupole moment Q) and recalculates C<sub>Q</sub> = eQV<sub>zz</sub>/h
          in the Matched Sites table.
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
            mb: 1.5,
          }}
        >
          <TextField
            size='small'
            placeholder='Filter element (e.g. H, O, 17)...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{minWidth: 220}}
          />
          <Box sx={{display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap'}}>
            {activeSet.size > 0 && (
              <FormControlLabel
                control={
                  <Switch
                    size='small'
                    checked={onlyActive}
                    onChange={(e) => setOnlyActive(e.target.checked)}
                  />
                }
                label={`Elements in results (${activeSet.size})`}
              />
            )}
            <Button
              size='small'
              variant='outlined'
              onClick={() => applyPreset('nmr')}
            >
              Common NMR defaults
            </Button>
            <Button
              size='small'
              variant='outlined'
              onClick={() => applyPreset('quadrupolar')}
            >
              Quadrupolar defaults (²H, etc.)
            </Button>
          </Box>
        </Box>

        <TableContainer sx={{maxHeight: 420}}>
          <Table size='small' stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>El</TableCell>
                <TableCell>Isotope</TableCell>
                <TableCell align='right'>Spin I</TableCell>
                <TableCell align='right'>γ / 2π (MHz/T)</TableCell>
                <TableCell align='right'>γ (10⁷ rad·s⁻¹·T⁻¹)</TableCell>
                <TableCell align='right'>Q (mb)</TableCell>
                <TableCell align='right'>Abundance (%)</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((entry) => {
                const nmrIsos = getNmrActiveIsotopes(entry.symbol)
                const selected = getSelectedIsotope(entry.symbol)
                const selectedMass =
                  selected?.mass || getDefaultIsotopeMass(entry.symbol, 'nmr') || ''
                const info = selected?.info
                const gammaMHzT = info ? gammaToMHzPerT(info.gamma) : null
                const isCustom = Boolean(overrides[entry.symbol])

                return (
                  <TableRow
                    key={entry.symbol}
                    hover
                    sx={
                      isCustom
                        ? {backgroundColor: 'action.selected'}
                        : undefined
                    }
                  >
                    <TableCell sx={{fontWeight: 600}}>
                      {entry.symbol}
                      <Typography
                        component='span'
                        variant='caption'
                        color='text.secondary'
                        sx={{ml: 0.5}}
                      >
                        ({entry.Z})
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Select
                        size='small'
                        value={selectedMass}
                        onChange={(e) =>
                          setElementIsotope(entry.symbol, String(e.target.value))
                        }
                        sx={{minWidth: 110}}
                      >
                        {nmrIsos.map(([mass, iso]) => (
                          <MenuItem key={mass} value={mass}>
                            {mass}
                            {entry.symbol} (I={formatSpin(iso.spin)})
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                    <TableCell align='right'>
                      {info ? formatSpin(info.spin) : '—'}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {gammaMHzT !== null ? gammaMHzT.toFixed(3) : '—'}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {info?.gamma != null
                        ? (info.gamma / 1e7).toFixed(4)
                        : '—'}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {info?.Q ? info.Q.toFixed(2) : '0'}
                    </TableCell>
                    <TableCell align='right' sx={{fontFamily: 'monospace'}}>
                      {info?.abundance != null
                        ? info.abundance.toFixed(2)
                        : '—'}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant='contained'>
          Done
        </Button>
      </DialogActions>
    </Dialog>
  )
}
