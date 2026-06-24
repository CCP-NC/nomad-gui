import {useMemo} from 'react'

import config from '../config'
import {DashboardEntryPoint} from '../models/configModels'
import {useInfo} from './useInfo'

export type DashboardLaunchMode = 'embedded' | 'tab'

export type DashboardInfo = DashboardEntryPoint & {
  url: string
  launch_modes: DashboardLaunchMode[]
}

function getBackendBaseUrl(): string {
  const services = config.services
  const basePath = services.api_base_path?.replace(/\/+$/, '') ?? ''
  const host = services.api_host
  if (services.https) {
    return `https://${host}${basePath}`
  }
  return `http://${host}:${services.api_port}${basePath}`
}

function getDashboardUrl(ep: DashboardEntryPoint): string {
  if (ep.external_url) return ep.external_url
  return `${getBackendBaseUrl()}/dashboards/${ep.id_url_safe}/`
}

function toDashboardInfo(ep: DashboardEntryPoint): DashboardInfo {
  return {
    ...ep,
    launch_modes: ep.launch_modes ?? ['embedded', 'tab'],
    url: getDashboardUrl(ep),
  }
}

export function useDashboards() {
  const info = useInfo()

  return useMemo(() => {
    const entryPoints = info?.data?.plugin_entry_points
    const items: DashboardInfo[] = entryPoints
      ? (entryPoints as DashboardEntryPoint[])
          .filter((ep) => ep.entry_point_type === 'dashboard')
          .map(toDashboardInfo)
      : []
    return {
      data: items,
      isLoading: info.isLoading,
      error: info.error,
    }
  }, [info])
}
