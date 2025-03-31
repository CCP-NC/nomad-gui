import {useMemo} from 'react'

import {LayoutItem} from '../../components/layout/Layout'
import useRouteData from '../../components/routing/useRouteData'
import {appEntryRoute} from '../apps/appsRoute'
import entryRoute from './entryRoute'

const simulationLayout: LayoutItem = {
  type: 'container',
  children: [
    {
      type: 'materialCard',
    },
    {
      type: 'simulationElectronicPropertiesCard',
    },
    {
      type: 'simulationGeometryOptimizationCard',
    },
  ],
}

export function useEntrySimulationLayout() {
  const {archive: archiveData} = useRouteData(entryRoute, appEntryRoute)

  const layout = useMemo(() => {
    // TODO: Remove this section when the layout is implemented in the simulation archive in the backend
    const topology = (
      archiveData?.results as {material?: {topology?: object[]}} & object
    )?.material?.topology
    const electronic = (
      archiveData?.results as {properties?: {electronic?: object}} & object
    )?.properties?.electronic
    const geometryOptimization = (
      archiveData?.results as {
        properties?: {geometry_optimization?: object}
      } & object
    )?.properties?.geometry_optimization
    const isSimulation =
      geometryOptimization ||
      electronic ||
      (topology && Array.isArray(topology) && topology.length > 0)
    if (isSimulation) {
      return simulationLayout
    }

    return undefined
  }, [archiveData?.results])

  return {layout}
}
