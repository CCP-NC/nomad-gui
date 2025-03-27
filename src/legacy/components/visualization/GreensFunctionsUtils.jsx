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
import { mergeObjects, alphabet, resolveInternalRef } from '../../utils'

export const gfError = 'Could not load Greens functions.'
export const types = {
  greens_function_iw_im: {
    xLabel: 'i\u03c9<sub>n</sub>',
    yLabel: 'Im G(i\u03c9<sub>n</sub>)',
    axis: 'matsubara_freq'
  },
  self_energy_iw_im: {
    xLabel: 'i\u03c9<sub>n</sub>',
    yLabel: 'Im \u03A3(i\u03c9<sub>n</sub>)',
    axis: 'matsubara_freq'
  },
  greens_function_tau_re: {
    xLabel: '\u03c4<sub>n</sub>',
    yLabel: 'Re G(\u03c4<sub>n</sub>)',
    axis: 'tau'
  },
  greens_function_freq_im: {
    xLabel: '\u03c9',
    yLabel: 'Im G(\u03c9)',
    axis: 'frequencies'
  },
  self_energy_freq_im: {
    xLabel: '\u03c9',
    yLabel: 'Im \u03A3(\u03c9)',
    axis: 'frequencies'
  }
}

/**
 * Given index and archive, resolves the data for plotting Green's functions.
 */
export function resolveGreensFunctions(properties, archive, pattern) {
  // Return undefined if property not available
  if (!properties.has('greens_functions_electronic')) return false

  // With the current metainfo for Green's functions, we cannot tell just with
  // the index data what type of plots will be available. Because of this, we
  // don't show anything until the archive is loaded.
  // TODO: This could be fixed by refactoring the greens functions data so that
  // each section would contain an indexed list of what plots it contains.
  if (!archive) return false

  // Resolve the final data once archive is here
  let gfReferences = archive?.results?.properties?.electronic?.greens_functions_electronic || []
  if (!Array.isArray(gfReferences)) gfReferences = [gfReferences]
  const greensFunctions = []
  for (const reference of gfReferences) {
    // Resolving Green's function quantities in tau
    const gfTau = {}
    const matchTau = reference.tau ? reference.tau.match(pattern) : undefined
    const pathTau = matchTau ? matchTau[2] : reference.tau
    const matchGreensFunctionTau = reference.greens_function_tau ? reference.greens_function_tau.match(pattern) : undefined
    const pathGreensFunctionTau = matchGreensFunctionTau ? matchGreensFunctionTau[2] : reference.greens_function_tau
    const sourceArchiveTau = matchTau
      ? (archive.m_ref_archives[matchTau[1]] || archive.m_ref_archives[reference.tau.split('#')[0]])
      : archive
    if (sourceArchiveTau && pathTau) {
      // @TODO ask why I have to flatten the axes (tau, matsubara_freq, frequencies) arrays
      gfTau.tau = resolveInternalRef(pathTau, sourceArchiveTau).flat()
      const greensFunctionTau = resolveInternalRef(pathGreensFunctionTau, sourceArchiveTau)
      gfTau.greens_function_tau_re = greensFunctionTau ? greensFunctionTau.re : undefined
    }

    // Resolving Green's function quantities in Matsubara frequencies
    const gfMatsFreq = {}
    const matchMatsFreq = reference.matsubara_freq ? reference.matsubara_freq.match(pattern) : undefined
    const pathMatsFreq = matchMatsFreq ? matchMatsFreq[2] : reference.matsubara_freq
    const matchGreensFunctionMatsFreq = reference.greens_function_iw ? reference.greens_function_iw.match(pattern) : undefined
    const pathGreensFunctionMatsFreq = matchGreensFunctionMatsFreq ? matchGreensFunctionMatsFreq[2] : reference.greens_function_iw
    const matchSelfEnergyMatsFreq = reference.self_energy_iw ? reference.self_energy_iw.match(pattern) : undefined
    const pathSelfEnergyMatsFreq = matchSelfEnergyMatsFreq ? matchSelfEnergyMatsFreq[2] : reference.self_energy_iw
    const sourceArchiveMatsFreq = matchMatsFreq
      ? (archive.m_ref_archives[matchMatsFreq[1]] || archive.m_ref_archives[reference.matsubara_freq.split('#')[0]])
      : archive
    if (sourceArchiveMatsFreq && pathMatsFreq) {
      gfMatsFreq.matsubara_freq = resolveInternalRef(pathMatsFreq, sourceArchiveMatsFreq).flat()
      const greensFunctionMatsFreq = resolveInternalRef(pathGreensFunctionMatsFreq, sourceArchiveMatsFreq)
      gfMatsFreq.greens_function_iw_im = greensFunctionMatsFreq ? greensFunctionMatsFreq.im : undefined
      const selfEnergyMatsFreq = resolveInternalRef(pathSelfEnergyMatsFreq, sourceArchiveMatsFreq)
      gfMatsFreq.self_energy_iw_im = selfEnergyMatsFreq ? selfEnergyMatsFreq.im : undefined
    }
    const gfImAxis = mergeObjects(gfTau, gfMatsFreq)

    // Resolving Green's function quantities in Matsubara frequencies
    const gfFreq = {}
    const matchFreq = reference.frequencies ? reference.frequencies.match(pattern) : undefined
    const pathFreq = matchFreq ? matchFreq[2] : reference.frequencies
    const matchGreensFunctionFreq = reference.greens_function_freq ? reference.greens_function_freq.match(pattern) : undefined
    const pathGreensFunctionFreq = matchGreensFunctionFreq ? matchGreensFunctionFreq[2] : reference.greens_function_freq
    const matchSelfEnergyFreq = reference.self_energy_freq ? reference.self_energy_freq.match(pattern) : undefined
    const pathSelfEnergyFreq = matchSelfEnergyFreq ? matchSelfEnergyFreq[2] : reference.self_energy_freq
    const sourceArchiveFreq = matchFreq
      ? (archive.m_ref_archives[matchFreq[1]] || archive.m_ref_archives[reference.frequencies.split('#')[0]])
      : archive
    if (sourceArchiveFreq && pathFreq) {
      gfFreq.frequencies = resolveInternalRef(pathFreq, sourceArchiveFreq).flat()
      const greensFunctionFreq = resolveInternalRef(pathGreensFunctionFreq, sourceArchiveFreq)
      gfFreq.greens_function_freq_im = greensFunctionFreq ? greensFunctionFreq.im : undefined
      const selfEnergyFreq = resolveInternalRef(pathSelfEnergyFreq, sourceArchiveFreq)
      gfFreq.self_energy_freq_im = selfEnergyFreq ? selfEnergyFreq.im : undefined
    }

    // Merging all resolved data into gf.
    const gf = mergeObjects(gfImAxis, gfFreq)
    gf.type = reference.type || undefined
    gf.label = reference.label || undefined
    gf.m_path = `${archive?.metadata?.entry_id}/data/results/properties/electronic/greens_functions_electronic`
    if (Object.keys(gf).length !== 0 && gf.type !== 'impurity') greensFunctions.push(gf)
  }

  // Store all data under one dictionary for plotting
  const data = {}
  for (const gf of greensFunctions) {
    for (const [type, value] of Object.entries(types)) {
      if (gf[type] && gf[value.axis]) {
        const oldData = data[type]
        if (!oldData) {
          data[type] = []
        }
        data[type].push({x: gf[value.axis], y: gf[type]})
      }
    }
  }
  return data
}
