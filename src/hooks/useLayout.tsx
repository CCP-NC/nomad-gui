import {cloneDeep} from 'lodash-es'
import {useMemo} from 'react'

import {compileLayout, evaluateQuery} from '../components/editor/utils'
import {LayoutItem} from '../components/layout/Layout'
import catalysisLayout from '../components/layout/layouts/catalysis.json'
import defaultLayout from '../components/layout/layouts/default.json'
import nexusLayout from '../components/layout/layouts/nexus.json'
import simulationLayout from '../components/layout/layouts/simulation.json'
import solarCellLayout from '../components/layout/layouts/solar_cell.json'
import {EntryMetadataResponse} from '../models/graphResponseModels'

export type Layout = {
  id: string
  priority: number
  label: string
  overview: LayoutItem
  query?: Record<string, unknown>
}

/**
 * Returns a list of fully compiled layouts that match the given entry index.
 * @param index The entry index data from ES.
 * @param layouts The available layouts.
 */
export function getMatchingLayouts(
  layouts: Layout[],
  index: EntryMetadataResponse,
): Layout[] {
  // TODO: Switching between layouts does not work very well, so for now we only return
  // the first matching layout
  const matchingLayout = layouts.find((layout) =>
    evaluateQuery(layout.query, index),
  )
  const matchingLayouts = matchingLayout ? [matchingLayout] : []

  return matchingLayouts
    .sort((a, b) => a.priority! - b.priority!)
    .map((layout) => {
      const copy = cloneDeep(layout)
      copy.overview = compileLayout(copy.overview, index) as LayoutItem
      return copy
    })
}

/**
 * Hook for retrieving all of the available layouts.
 */
export const useLayouts = (): Layout[] => {
  return useMemo(
    () =>
      [
        simulationLayout,
        catalysisLayout,
        nexusLayout,
        solarCellLayout,
        defaultLayout,
      ] as Layout[],
    [],
  )
}
