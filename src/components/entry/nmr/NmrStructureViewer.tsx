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
  Skeleton,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import React, {useEffect, useMemo, useRef, useState} from 'react'

import {CardHeader} from '../../cards/CardHeader'
import {useNmrIsotopes} from '../../search/nmr/nmrIsotopes'
import {
  type MattervizStructure,
  buildMattervizIsotopeProps,
} from './nmrArchiveAdapter'

type TensorMode = 'shielding' | 'electric_field_gradient' | 'none'

type MattervizStructureElement = HTMLElement & {
  structure?: MattervizStructure
  structure_series_key?: unknown
  scene_props?: Record<string, unknown>
  highlighted_sites?: number[]
  selected_sites?: number[]
  allow_file_drop?: boolean
  site_sidebar?: boolean | 'auto'
  show_controls?: boolean | string
  keep_molecules_whole?: boolean
}

const HIGHLIGHT_COLOR = '#ff4500'
const SELECTED_SITE_TENSOR_KEY = 'selected_site'
const IDENTITY_TENSOR = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]

let mattervizLoadPromise: Promise<unknown> | null = null

function loadMattervizElements(): Promise<unknown> {
  if (!mattervizLoadPromise) {
    mattervizLoadPromise = import('matterviz/elements').catch((err) => {
      mattervizLoadPromise = null
      throw err
    })
  }
  return mattervizLoadPromise
}

export type NmrStructureViewerProps = {
  structure: MattervizStructure | null
  hasShielding: boolean
  hasEfg: boolean
  elements: string[]
  highlightedAtomIndices: number[]
  highlightedSiteLabel?: string
  onClearHighlight?: () => void
}

export const NmrStructureViewer: React.FC<NmrStructureViewerProps> = ({
  structure,
  hasShielding,
  hasEfg,
  elements,
  highlightedAtomIndices,
  highlightedSiteLabel,
  onClearHighlight,
}) => {
  const {overrides, getSelectedIsotope} = useNmrIsotopes()
  const [elementsReady, setElementsReady] = useState(
    () =>
      typeof customElements !== 'undefined' &&
      Boolean(customElements.get('mv-structure')),
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [tensorMode, setTensorMode] = useState<TensorMode>(() =>
    hasShielding ? 'shielding' : hasEfg ? 'electric_field_gradient' : 'none',
  )
  const [anisotropyOnly, setAnisotropyOnly] = useState(false)
  const [showAxes, setShowAxes] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const elementRef = useRef<MattervizStructureElement | null>(null)

  const effectiveTensorMode: TensorMode = useMemo(() => {
    if (tensorMode === 'shielding' && !hasShielding) {
      return hasEfg ? 'electric_field_gradient' : 'none'
    }
    if (tensorMode === 'electric_field_gradient' && !hasEfg) {
      return hasShielding ? 'shielding' : 'none'
    }
    return tensorMode
  }, [tensorMode, hasShielding, hasEfg])

  const isotopeProps = useMemo(
    () => buildMattervizIsotopeProps(elements, getSelectedIsotope),
    // overrides ensures recomputation whenever the user edits Isotope Settings
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [elements, getSelectedIsotope, overrides],
  )

  // Lazily register <mv-structure> custom element
  useEffect(() => {
    if (elementsReady) return
    let cancelled = false
    loadMattervizElements()
      .then(() => {
        if (!cancelled) setElementsReady(true)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Failed to load MatterViz 3D viewer.',
          )
        }
      })
    return () => {
      cancelled = true
    }
  }, [elementsReady])

  // Mount the custom element once when ready so WebGL context stays alive across prop updates
  useEffect(() => {
    if (!elementsReady || !containerRef.current || !structure) return
    const host = containerRef.current
    if (!elementRef.current) {
      const el = document.createElement(
        'mv-structure',
      ) as MattervizStructureElement
      el.style.width = '100%'
      el.style.height = '100%'
      el.style.display = 'block'
      el.allow_file_drop = false
      el.site_sidebar = false
      el.keep_molecules_whole = true
      host.innerHTML = ''
      host.appendChild(el)
      elementRef.current = el
    }
    return () => {
      if (elementRef.current && elementRef.current.parentNode === host) {
        host.removeChild(elementRef.current)
      }
      elementRef.current = null
    }
  }, [elementsReady, Boolean(structure)])

  // Attach a sparse overlay tensor on highlighted atoms so selected sites stand
  // out vividly (even when tensor mode shrinks atom core spheres to 20%).
  const displayStructure = useMemo(() => {
    if (
      !structure ||
      effectiveTensorMode === 'none' ||
      highlightedAtomIndices.length === 0
    ) {
      return structure
    }
    const highlightedSet = new Set(highlightedAtomIndices)
    return {
      ...structure,
      sites: structure.sites.map((site, idx) => {
        if (!highlightedSet.has(idx)) return site
        const activeTensor = site.properties?.[effectiveTensorMode]
        return {
          ...site,
          properties: {
            ...site.properties,
            [SELECTED_SITE_TENSOR_KEY]: activeTensor ?? IDENTITY_TENSOR,
          },
        }
      }),
    }
  }, [structure, effectiveTensorMode, highlightedAtomIndices])

  // Sync structure data while keeping structure_series_key pinned to the base
  // structure so highlighting never resets camera or molecular unwrapping.
  useEffect(() => {
    const el = elementRef.current
    if (!el || !structure || !displayStructure) return
    el.structure_series_key = structure
    el.structure = displayStructure
  }, [structure, displayStructure, elementsReady])

  // Sync tensor layer, highlight overlay & isotope settings
  useEffect(() => {
    const el = elementRef.current
    if (!el || !structure) return
    const hasHighlight = highlightedAtomIndices.length > 0
    const siteTensor =
      effectiveTensorMode === 'none'
        ? undefined
        : {
            key: effectiveTensorMode,
            anisotropy_only:
              effectiveTensorMode === 'shielding' ? anisotropyOnly : false,
            show_axes: showAxes,
            show_shell: true,
            show_rings: true,
            opacity: hasHighlight ? 0.1 : 0.2,
            ...(effectiveTensorMode === 'electric_field_gradient'
              ? {
                  isotopes: isotopeProps.isotopes,
                  quadrupole_moments: isotopeProps.quadrupole_moments,
                }
              : {}),
            ...(hasHighlight
              ? {
                  overlays: [
                    {
                      key: SELECTED_SITE_TENSOR_KEY,
                      anisotropy_only:
                        effectiveTensorMode === 'shielding'
                          ? anisotropyOnly
                          : false,
                      color: HIGHLIGHT_COLOR,
                      opacity: 0.55,
                      show_shell: true,
                      show_rings: true,
                      show_axes: true,
                    },
                  ],
                }
              : {}),
          }

    el.scene_props = {
      ...(el.scene_props ?? {}),
      site_tensor: siteTensor,
      active_highlight_color: HIGHLIGHT_COLOR,
      selection_highlight_color: HIGHLIGHT_COLOR,
      show_polyhedra: 'never',
      bond_thickness: 0.04,
    }
  }, [
    structure,
    elementsReady,
    effectiveTensorMode,
    anisotropyOnly,
    showAxes,
    isotopeProps,
    highlightedAtomIndices.length,
  ])

  // Sync click-to-highlight site indices from 1D spectrum or per-site table
  useEffect(() => {
    const el = elementRef.current
    if (!el) return
    el.highlighted_sites = highlightedAtomIndices
    el.selected_sites = highlightedAtomIndices
  }, [highlightedAtomIndices, elementsReady])

  const hasAnyTensor = hasShielding || hasEfg

  return (
    <Card
      variant='outlined'
      sx={{height: '100%', display: 'flex', flexDirection: 'column'}}
    >
      <CardHeader
        title='3D Structure & NMR Tensors'
        actions={
          highlightedSiteLabel ? (
            <Chip
              size='small'
              color='primary'
              label={`Highlighted: ${highlightedSiteLabel} (${highlightedAtomIndices.length})`}
              onDelete={onClearHighlight}
            />
          ) : undefined
        }
      />
      <CardContent
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          pt: 1,
          '&:last-child': {pb: 1.5},
        }}
      >
        {hasAnyTensor && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <ToggleButtonGroup
              size='small'
              exclusive
              value={effectiveTensorMode}
              onChange={(_e, next: TensorMode | null) => {
                if (next) setTensorMode(next)
              }}
              aria-label='NMR tensor overlay'
              sx={{'& .MuiToggleButton-root': {textTransform: 'none'}}}
            >
              {hasShielding && (
                <ToggleButton value='shielding'>Shielding (σ)</ToggleButton>
              )}
              {hasEfg && (
                <ToggleButton value='electric_field_gradient'>
                  EFG (V)
                </ToggleButton>
              )}
              <ToggleButton value='none'>Structure only</ToggleButton>
            </ToggleButtonGroup>

            {effectiveTensorMode !== 'none' && (
              <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5}}>
                {effectiveTensorMode === 'shielding' && (
                  <FormControlLabel
                    sx={{m: 0}}
                    control={
                      <Switch
                        size='small'
                        checked={anisotropyOnly}
                        onChange={(e) => setAnisotropyOnly(e.target.checked)}
                      />
                    }
                    label={
                      <Typography variant='caption'>Anisotropy only</Typography>
                    }
                  />
                )}
                <FormControlLabel
                  sx={{m: 0}}
                  control={
                    <Switch
                      size='small'
                      checked={showAxes}
                      onChange={(e) => setShowAxes(e.target.checked)}
                    />
                  }
                  label={
                    <Typography variant='caption'>Principal axes</Typography>
                  }
                />
              </Box>
            )}
          </Box>
        )}

        {loadError ? (
          <Alert severity='warning'>{loadError}</Alert>
        ) : !structure ? (
          <Alert severity='info'>
            No atomic coordinates available in this entry archive.
          </Alert>
        ) : !elementsReady ? (
          <Skeleton variant='rounded' height={440} />
        ) : (
          <Box
            ref={containerRef}
            data-testid='nmr-matterviz-viewer'
            sx={{
              width: '100%',
              height: 460,
              minHeight: 380,
              borderRadius: 1,
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'divider',
              position: 'relative',
            }}
          />
        )}

        <Typography variant='caption' color='text.secondary'>
          Hover any atom to inspect its NMR tensor principal values and
          invariants. Click a peak in the 1D spectrum or a row in the table
          below to highlight all symmetry-equivalent atoms in 3D.
        </Typography>
      </CardContent>
    </Card>
  )
}
