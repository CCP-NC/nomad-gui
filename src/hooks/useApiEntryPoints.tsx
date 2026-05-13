import {useMemo} from 'react'

import {APIEntryPoint} from '../models/configModels'
import {ENV} from '../utils/env'
import {useInfo} from './useInfo'

/**
 * Returns all API entry points keyed by id, including the built-in NOMAD and
 * Optimade APIs alongside plugin-provided entry points.
 */
export function useApiEntryPoints(): Record<string, APIEntryPoint> {
  const info = useInfo()
  return useMemo(() => {
    // Get API entry points from info
    const entryPoints: Record<string, APIEntryPoint> = {
      ...(info?.data?.plugin_entry_points as unknown as Record<
        string,
        APIEntryPoint
      >),
    }

    // Add some APIs manually here
    const nomadApi: APIEntryPoint = {
      description:
        'The built-in NOMAD API that allows you to interact with this deployment programmatically.',
      entry_point_type: 'api',
      id: 'nomad_api?',
      id_url_safe: 'nomad',
      name: 'The NOMAD API',
      plugin_package: 'nomad-FAIR',
      documentation_absolute_url: `${ENV.SITE_URL}/api/v1/extensions/docs`,
      prefix: 'api/v1',
    }
    entryPoints[nomadApi.id!] = nomadApi
    const optimadeApi: APIEntryPoint = {
      description:
        'The Open Databases Integration for Materials Design (OPTIMADE) REST API hosted in this deployment.',
      entry_point_type: 'api',
      id: 'optimade_api?',
      id_url_safe: 'optimade',
      name: 'OPTIMADE API',
      plugin_package: 'nomad-FAIR',
      documentation_absolute_url: `${ENV.SITE_URL}/optimade/v1/extensions/docs`,
      prefix: 'api/optimade',
    }
    entryPoints[optimadeApi.id!] = optimadeApi

    return Object.values(entryPoints)
      .filter(
        (plugin: APIEntryPoint) =>
          plugin.entry_point_type === 'api' &&
          plugin.id != 'nomad_gui.apis:gui_api',
      )
      .reduce((acc: Record<string, APIEntryPoint>, plugin: APIEntryPoint) => {
        acc[plugin.id!] = plugin
        return acc
      }, {})
  }, [info])
}

/**
 * Look up an API entry point by either its `id` or its `id_url_safe`.
 */
export function findApiEntryPoint(
  apis: Record<string, APIEntryPoint>,
  key: string,
): APIEntryPoint | undefined {
  return apis[key] || Object.values(apis).find((a) => a.id_url_safe === key)
}
