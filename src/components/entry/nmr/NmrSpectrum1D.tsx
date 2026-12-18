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
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useTheme,
} from '@mui/material'
import type Plotly from 'plotly.js-dist-min'
import React, {useCallback, useMemo, useState} from 'react'

import Plot from '../../../legacy/components/plotting/Plot'
import {CardHeader} from '../../cards/CardHeader'
import {useNmrIsotopes} from '../../search/nmr/nmrIsotopes'
import type {RawNmrSite} from '../../search/nmr/nmrSiteMatcher'
import {
  type ElementReferencing,
  type SpectrumLineshape,
  compute1DSpectrum,
  getDefaultBroadeningPpm,
} from './nmrArchiveAdapter'

export type NmrSpectrum1DProps = {
  sites: RawNmrSite[]
  elements: string[]
  selectedElement: string
  onSelectElement: (element: string) => void
  selectedSiteKey: string | null
  onSelectSite: (siteKey: string | null) => void
  referencingByElement: Record<string, ElementReferencing>
  onChangeReferencing: (element: string, next: ElementReferencing) => void
}

export const NmrSpectrum1D: React.FC<NmrSpectrum1DProps> = ({
  sites,
  elements,
  selectedElement,
  onSelectElement,
  selectedSiteKey,
  onSelectSite,
  referencingByElement,
  onChangeReferencing,
}) => {
  const theme = useTheme()
  const {getSelectedIsotope} = useNmrIsotopes()
  const [lineshape, setLineshape] = useState<SpectrumLineshape>('lorentzian')
  const [broadeningMap, setBroadeningMap] = useState<Record<string, number>>({})

  const activeBroadening =
    broadeningMap[selectedElement] ?? getDefaultBroadeningPpm(selectedElement)
  const activeRef: ElementReferencing = referencingByElement[
    selectedElement
  ] ?? {
    enabled: false,
    reference: 0,
    gradient: -1,
  }

  const elementCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const s of sites) {
      if (s.element && Number.isFinite(s.magnetic_shielding_isotropy)) {
        counts[s.element] = (counts[s.element] ?? 0) + 1
      }
    }
    return counts
  }, [sites])

  const filteredSites = useMemo(() => {
    const out: Array<{site: RawNmrSite; idx: number}> = []
    sites.forEach((site, idx) => {
      if (site.element === selectedElement) {
        out.push({site, idx})
      }
    })
    return out
  }, [sites, selectedElement])

  const spectrum = useMemo(
    () =>
      compute1DSpectrum(filteredSites, {
        lineshape,
        broadeningPpm: activeBroadening,
        referencing: activeRef,
      }),
    [filteredSites, lineshape, activeBroadening, activeRef],
  )

  const selectedStick = useMemo(
    () => spectrum.sticks.find((s) => s.siteKey === selectedSiteKey) ?? null,
    [spectrum.sticks, selectedSiteKey],
  )

  const activeIso = selectedElement ? getSelectedIsotope(selectedElement) : null
  const primaryColor = theme.palette.primary.main
  const accentColor = theme.palette.secondary.main

  const plotData = useMemo((): Plotly.Data[] => {
    if (spectrum.sticks.length === 0) return []
    const traces: Plotly.Data[] = []

    if (lineshape !== 'sticks' && spectrum.xGrid.length > 0) {
      traces.push({
        type: 'scatter',
        mode: 'lines',
        name:
          lineshape === 'lorentzian' ? 'Lorentzian envelope' : 'Gaussian envelope',
        x: spectrum.xGrid,
        y: spectrum.yCurve,
        fill: 'tozeroy',
        fillcolor:
          theme.palette.mode === 'dark'
            ? 'rgba(66, 165, 245, 0.16)'
            : 'rgba(25, 118, 210, 0.12)',
        line: {color: primaryColor, width: 2},
        hoverinfo: 'skip',
      })
    }

    // Vertical stick stems
    const stemX: Array<number | null> = []
    const stemY: Array<number | null> = []
    for (const s of spectrum.sticks) {
      stemX.push(s.x, s.x, null)
      stemY.push(0, s.y, null)
    }
    traces.push({
      type: 'scatter',
      mode: 'lines',
      name: 'Sites',
      x: stemX,
      y: stemY,
      line: {
        color:
          lineshape === 'sticks'
            ? primaryColor
            : theme.palette.text.secondary,
        width: lineshape === 'sticks' ? 2 : 1.2,
      },
      hoverinfo: 'skip',
      showlegend: false,
    })

    // Interactive peak markers (click to highlight site in table & 3D)
    const xLabel = spectrum.isChemicalShift ? 'δ_iso' : 'σ_iso'
    traces.push({
      type: 'scatter',
      mode: 'markers',
      name: 'Isotropic peaks',
      x: spectrum.sticks.map((s) => s.x),
      y: spectrum.sticks.map((s) => s.y),
      customdata: spectrum.sticks.map((s) => s.siteKey),
      text: spectrum.sticks.map((s) => {
        const groupLine = s.chemicalGroup
          ? `<br>Group: ${s.chemicalGroup}`
          : ''
        return `<b>${s.siteLabel}</b><br>${xLabel}: ${s.x.toFixed(2)} ppm<br>Multiplicity: ${s.multiplicity}×${groupLine}<br><i>Click to highlight in 3D</i>`
      }),
      hovertemplate: '%{text}<extra></extra>',
      marker: {
        size: 8,
        color: primaryColor,
        line: {color: theme.palette.background.paper, width: 1.5},
      },
    })

    if (selectedStick) {
      traces.push({
        type: 'scatter',
        mode: 'lines+markers',
        name: `Selected (${selectedStick.siteLabel})`,
        x: [selectedStick.x, selectedStick.x],
        y: [0, selectedStick.y],
        customdata: [selectedStick.siteKey, selectedStick.siteKey],
        line: {color: accentColor, width: 3},
        marker: {
          size: [0, 12],
          color: accentColor,
          line: {color: theme.palette.background.paper, width: 2},
        },
        hovertemplate: `<b>${selectedStick.siteLabel}</b><br>${xLabel}: ${selectedStick.x.toFixed(2)} ppm<br>Multiplicity: ${selectedStick.multiplicity}×<extra></extra>`,
      })
    }

    return traces
  }, [
    spectrum,
    lineshape,
    selectedStick,
    primaryColor,
    accentColor,
    theme.palette.mode,
    theme.palette.text.secondary,
    theme.palette.background.paper,
  ])

  const plotLayout = useMemo((): Partial<Plotly.Layout> => {
    const isoPrefix = activeIso
      ? `<sup>${activeIso.mass}</sup>${selectedElement} `
      : `${selectedElement} `
    const xTitle = spectrum.isChemicalShift
      ? `${isoPrefix}Chemical shift δ<sub>iso</sub> (ppm)`
      : `${isoPrefix}Isotropic shielding σ<sub>iso</sub> (ppm)`
    return {
      showlegend: false,
      hovermode: 'closest',
      xaxis: {
        title: {text: xTitle},
        autorange: spectrum.isChemicalShift ? 'reversed' : true,
        zeroline: false,
      },
      yaxis: {
        title: {text: 'Relative intensity (multiplicity)'},
        rangemode: 'tozero',
        zeroline: true,
      },
      margin: {l: 56, r: 20, t: 16, b: 52},
    }
  }, [activeIso, selectedElement, spectrum.isChemicalShift])

  const handlePlotClick = useCallback(
    (event: {points?: Array<{customdata?: unknown}>}) => {
      const point = event?.points?.find(
        (p) => typeof p.customdata === 'string' && p.customdata.length > 0,
      )
      if (!point || typeof point.customdata !== 'string') return
      const clickedKey = point.customdata
      onSelectSite(selectedSiteKey === clickedKey ? null : clickedKey)
    },
    [onSelectSite, selectedSiteKey],
  )

  return (
    <Card variant='outlined'>
      <CardHeader
        title='Quick 1D NMR Spectrum'
        actions={
          <Box sx={{display: 'flex', gap: 0.75, flexWrap: 'wrap'}}>
            {elements.map((el) => {
              const iso = getSelectedIsotope(el)
              const count = elementCounts[el] ?? 0
              const active = el === selectedElement
              return (
                <Chip
                  key={el}
                  size='small'
                  label={`${iso?.label || el} (${count})`}
                  color={active ? 'primary' : 'default'}
                  variant={active ? 'filled' : 'outlined'}
                  onClick={() => onSelectElement(el)}
                  sx={{cursor: 'pointer', fontWeight: active ? 600 : 400}}
                />
              )
            })}
          </Box>
        }
      />
      <CardContent sx={{pt: 1, '&:last-child': {pb: 1.5}}}>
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
          <Box
            sx={{display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap'}}
          >
            <ToggleButtonGroup
              size='small'
              exclusive
              value={lineshape}
              onChange={(_e, next: SpectrumLineshape | null) => {
                if (next) setLineshape(next)
              }}
              aria-label='1D spectrum lineshape'
              sx={{'& .MuiToggleButton-root': {textTransform: 'none'}}}
            >
              <ToggleButton value='lorentzian'>Lorentzian</ToggleButton>
              <ToggleButton value='gaussian'>Gaussian</ToggleButton>
              <ToggleButton value='sticks'>Sticks</ToggleButton>
            </ToggleButtonGroup>

            {lineshape !== 'sticks' && (
              <TextField
                size='small'
                type='number'
                label='FWHM (ppm)'
                value={activeBroadening}
                onChange={(e) => {
                  const val = Number.parseFloat(e.target.value)
                  if (Number.isFinite(val) && val > 0) {
                    setBroadeningMap((prev) => ({
                      ...prev,
                      [selectedElement]: val,
                    }))
                  }
                }}
                slotProps={{
                  htmlInput: {min: 0.05, max: 200, step: 0.1},
                }}
                sx={{width: 120}}
              />
            )}
          </Box>

          <Box
            sx={{display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap'}}
          >
            <FormControlLabel
              sx={{m: 0}}
              control={
                <Switch
                  size='small'
                  checked={activeRef.enabled}
                  onChange={(e) =>
                    onChangeReferencing(selectedElement, {
                      ...activeRef,
                      enabled: e.target.checked,
                    })
                  }
                />
              }
              label={
                <Typography variant='caption'>
                  Reference shift (δ = σ<sub>ref</sub> + g·σ)
                </Typography>
              }
            />
            {activeRef.enabled && (
              <>
                <TextField
                  size='small'
                  type='number'
                  label='σ_ref (ppm)'
                  value={activeRef.reference}
                  onChange={(e) => {
                    const val = Number.parseFloat(e.target.value)
                    if (Number.isFinite(val)) {
                      onChangeReferencing(selectedElement, {
                        ...activeRef,
                        reference: val,
                      })
                    }
                  }}
                  slotProps={{htmlInput: {step: 0.5}}}
                  sx={{width: 120}}
                />
                <TextField
                  size='small'
                  type='number'
                  label='Slope g'
                  value={activeRef.gradient}
                  onChange={(e) => {
                    const val = Number.parseFloat(e.target.value)
                    if (Number.isFinite(val)) {
                      onChangeReferencing(selectedElement, {
                        ...activeRef,
                        gradient: val,
                      })
                    }
                  }}
                  slotProps={{htmlInput: {step: 0.05}}}
                  sx={{width: 96}}
                />
              </>
            )}
          </Box>
        </Box>

        {spectrum.sticks.length === 0 ? (
          <Alert severity='info'>
            No magnetic shielding values available for {selectedElement}.
          </Alert>
        ) : (
          <Box sx={{height: 300, width: '100%'}}>
            <Plot
              /* @ts-expect-error Legacy JS Plot component props */
              data={plotData}
              layout={plotLayout}
              fixedMargins={false}
              onClick={handlePlotClick}
              data-testid='nmr-1d-spectrum-plot'
            />
          </Box>
        )}
      </CardContent>
    </Card>
  )
}
