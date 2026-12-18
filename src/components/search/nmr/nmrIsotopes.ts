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
import React, {createContext, useCallback, useContext, useMemo, useState} from 'react'

import rawIsotopeData from './nmrIsotopeData.json'

export type IsotopeInfo = {
  A: number
  mass: number
  abundance: number
  spin: number
  /** Gyromagnetic ratio in rad s^-1 T^-1 */
  gamma: number | null
  /** Nuclear quadrupole moment in millibarns (mb) */
  Q: number | null
}

export type ElementIsotopeEntry = {
  symbol: string
  Z: number
  isotopes: Record<string, IsotopeInfo>
  maxiso: string | null
  maxiso_NMR: string | null
  maxiso_Q: string | null
}

export type IsotopeSelectionMap = Record<string, string>

/**
 * Conversion factor from atomic units of EFG to MHz when multiplied by Q in millibarns:
 * Cq [MHz] = EFG_AU_MB_TO_MHZ * Q [mb] * Vzz [a.u.]
 * Matches @ccp-nc/crystvis-js and MagresView 2.
 */
export const EFG_AU_MB_TO_MHZ = 0.23496477815245767

const STORAGE_KEY = 'ccpnc.nmr.isotopes.v1'

export const NMR_ISOTOPE_DATA = rawIsotopeData as Record<string, ElementIsotopeEntry>

export function getNmrActiveIsotopes(element: string): Array<[string, IsotopeInfo]> {
  const entry = NMR_ISOTOPE_DATA[element]
  if (!entry) return []
  return Object.entries(entry.isotopes)
    .filter(([, iso]) => iso.spin > 0 && iso.gamma !== null)
    .sort((a, b) => a[1].A - b[1].A)
}

export function getDefaultIsotopeMass(
  element: string,
  mode: 'nmr' | 'quadrupolar' = 'nmr',
): string | null {
  const entry = NMR_ISOTOPE_DATA[element]
  if (!entry) return null
  if (mode === 'quadrupolar') {
    return entry.maxiso_Q || entry.maxiso_NMR || entry.maxiso
  }
  return entry.maxiso_NMR || entry.maxiso_Q || entry.maxiso
}

export function buildDefaultIsotopeMap(
  mode: 'nmr' | 'quadrupolar' = 'nmr',
): IsotopeSelectionMap {
  const map: IsotopeSelectionMap = {}
  for (const [symbol] of Object.entries(NMR_ISOTOPE_DATA)) {
    const def = getDefaultIsotopeMass(symbol, mode)
    if (def) map[symbol] = def
  }
  return map
}

export function getIsotopeInfo(
  element: string,
  massNumber?: string | null,
): {mass: string; label: string; info: IsotopeInfo} | null {
  const entry = NMR_ISOTOPE_DATA[element]
  if (!entry) return null
  const mass = massNumber || getDefaultIsotopeMass(element, 'nmr')
  if (!mass) return null
  const info = entry.isotopes[mass]
  if (!info) return null
  return {mass, label: `${mass}${element}`, info}
}

/**
 * Compute Cq in MHz from Vzz (in atomic units) for the given isotope.
 * Returns null if the isotope is not quadrupolar (spin <= 0.5 or Q is null/0) or Vzz is missing.
 */
export function computeCqMHz(
  vzzAu: number | null | undefined,
  isotope: IsotopeInfo | null | undefined,
): number | null {
  if (vzzAu === null || vzzAu === undefined || !Number.isFinite(vzzAu)) return null
  if (!isotope || isotope.spin <= 0.5 || !isotope.Q) return null
  return EFG_AU_MB_TO_MHZ * isotope.Q * vzzAu
}

/** Format spin quantum number as a fraction string (e.g. 0.5 -> "1/2", 1.5 -> "3/2"). */
export function formatSpin(spin: number): string {
  if (Number.isInteger(spin)) return String(spin)
  const twice = Math.round(spin * 2)
  return `${twice}/2`
}

/** Convert gamma from rad s^-1 T^-1 to gamma / (2*pi) in MHz/T. */
export function gammaToMHzPerT(gammaRadST: number | null): number | null {
  if (gammaRadST === null || !Number.isFinite(gammaRadST)) return null
  return gammaRadST / (2 * Math.PI * 1e6)
}

function loadStoredIsotopes(): IsotopeSelectionMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') return parsed as IsotopeSelectionMap
  } catch {
    // Ignore storage errors (private mode / SSR)
  }
  return {}
}

type NmrIsotopeContextValue = {
  /** Overrides relative to NMR defaults */
  overrides: IsotopeSelectionMap
  /** Resolve the active isotope mass + metadata for an element */
  getSelectedIsotope: (
    element: string,
  ) => {mass: string; label: string; info: IsotopeInfo} | null
  /** Set a specific isotope mass number (e.g. "2" for 2H) for an element */
  setElementIsotope: (element: string, massNumber: string) => void
  /** Reset all elements to default NMR or default quadrupolar isotopes */
  applyPreset: (mode: 'nmr' | 'quadrupolar') => void
}

const NmrIsotopeContext = createContext<NmrIsotopeContextValue | null>(null)

export const NmrIsotopeProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const existing = useContext(NmrIsotopeContext)
  const [overrides, setOverrides] = useState<IsotopeSelectionMap>(() =>
    loadStoredIsotopes(),
  )

  const persist = useCallback((next: IsotopeSelectionMap) => {
    setOverrides(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage errors
    }
  }, [])

  const setElementIsotope = useCallback(
    (element: string, massNumber: string) => {
      persist({...overrides, [element]: massNumber})
    },
    [overrides, persist],
  )

  const applyPreset = useCallback(
    (mode: 'nmr' | 'quadrupolar') => {
      if (mode === 'nmr') {
        persist({})
      } else {
        const quadOverrides: IsotopeSelectionMap = {}
        for (const [symbol, entry] of Object.entries(NMR_ISOTOPE_DATA)) {
          if (entry.maxiso_Q && entry.maxiso_Q !== entry.maxiso_NMR) {
            quadOverrides[symbol] = entry.maxiso_Q
          }
        }
        persist(quadOverrides)
      }
    },
    [persist],
  )

  const getSelectedIsotope = useCallback(
    (element: string) => {
      return getIsotopeInfo(element, overrides[element])
    },
    [overrides],
  )

  const value = useMemo(
    () => ({overrides, getSelectedIsotope, setElementIsotope, applyPreset}),
    [overrides, getSelectedIsotope, setElementIsotope, applyPreset],
  )

  if (existing) {
    return React.createElement(React.Fragment, null, children)
  }

  return React.createElement(NmrIsotopeContext.Provider, {value}, children)
}

export function useNmrIsotopes(): NmrIsotopeContextValue {
  const ctx = useContext(NmrIsotopeContext)
  if (!ctx) {
    return {
      overrides: {},
      getSelectedIsotope: (element: string) => getIsotopeInfo(element),
      setElementIsotope: () => undefined,
      applyPreset: () => undefined,
    }
  }
  return ctx
}
