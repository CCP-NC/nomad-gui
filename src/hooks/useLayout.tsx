import {cloneDeep} from 'lodash-es'
import {useMemo} from 'react'

import {compileLayout, evaluateQuery} from '../components/editor/utils'
import {SSNMR_LAYOUT_ID} from '../components/entry/nmr/nmrArchiveAdapter'
import {LayoutItem} from '../components/layout/Layout'
import catalysisLayout from '../components/layout/layouts/catalysis.json'
import defaultLayout from '../components/layout/layouts/default.json'
import materialLayout from '../components/layout/layouts/material.json'
import nexusLayout from '../components/layout/layouts/nexus.json'
import nexusV2Layout from '../components/layout/layouts/nexus_v2.json'
import nexusV2RootLayout from '../components/layout/layouts/nexus_v2_root.json'
import simulationLayout from '../components/layout/layouts/simulation.json'
import solarCellLayout from '../components/layout/layouts/solar_cell.json'
import config from '../config'
import {EntryMetadataResponse} from '../models/graphResponseModels'
import {EntryLayoutState, Layout} from '../models/layoutModels'

type EntryPageData = EntryMetadataResponse & EntryLayoutState

const SSNMR_LAYOUT: Layout = {
  id: SSNMR_LAYOUT_ID,
  label: 'ssNMR Overview',
  priority: -1,
  overview: {
    type: 'container',
    children: [],
  },
}

export function isNmrEntry(entryData: EntryMetadataResponse | undefined): boolean {
  const quantities = (entryData as {quantities?: unknown} | undefined)
    ?.quantities
  return (
    Array.isArray(quantities) &&
    quantities.includes('results.properties.spectroscopic.nmr_sites')
  )
}

export function isServerLayoutModeEnabled() {
  return Boolean(config.ui?.entry?.server_layouts)
}

function compileLayoutDefinition(
  layout: Layout,
  index: EntryMetadataResponse,
): Layout {
  const copy = cloneDeep(layout)
  copy.overview = compileLayout(copy.overview, index) as LayoutItem
  return copy
}

function getMatchingLayouts(
  layouts: Layout[],
  index: EntryMetadataResponse,
): Layout[] {
  const matchingLayout = layouts.find((layout) => {
    return evaluateQuery(layout.query ?? undefined, index)
  })
  const matchingLayouts = matchingLayout ? [matchingLayout] : []

  return matchingLayouts
    .sort((a, b) => a.priority - b.priority)
    .map((layout) => compileLayoutDefinition(layout, index))
}

function resolveServerLayouts(layouts: Layout[] | undefined): Layout[] {
  if (!layouts?.length) {
    throw new Error('No matching layouts were provided by the server.')
  }
  return layouts.toSorted((a, b) => a.priority - b.priority)
}

function useLayouts(): Layout[] {
  return useMemo(
    () =>
      [
        simulationLayout,
        catalysisLayout,
        nexusLayout,
        nexusV2Layout,
        nexusV2RootLayout,
        solarCellLayout,
        materialLayout,
        defaultLayout,
      ] as Layout[],
    [],
  )
}

/**
 * Hook for retrieving the matching and compiled layouts for an entry.
 * Server layouts arrive compiled; legacy layouts are matched and compiled locally.
 */
export function useEntryLayouts(entryData: EntryPageData) {
  const useServerLayouts = isServerLayoutModeEnabled()
  const layouts = useLayouts()

  // FIXME: Temporarily use front-end layouts for materials while the layout is being
  // developed.
  const isMaterial =
    entryData?.entry_type === 'MaterialsEntry' &&
    entryData?.parser_name === 'nomad_materials.parsers:materials_parser'

  const {matchingLayouts, error} = useMemo(() => {
    try {
      const baseLayouts =
        useServerLayouts && !isMaterial
          ? resolveServerLayouts(entryData.matching_layouts)
          : getMatchingLayouts(layouts, entryData)
      if (isNmrEntry(entryData)) {
        return {
          matchingLayouts: [SSNMR_LAYOUT, ...baseLayouts],
          error: null,
        }
      }
      return {
        matchingLayouts: baseLayouts,
        error: null,
      }
    } catch (e) {
      return {
        matchingLayouts: [],
        error: e as Error,
      }
    }
  }, [entryData, isMaterial, layouts, useServerLayouts])

  return {
    matchingLayouts,
    isLoading: false,
    error,
  }
}
