import {useMemo} from 'react'

import {useInfo} from '../../hooks/useInfo'

/** `PluginPackage` as returned by the info endpoint. */
export type PluginPackageInfo = {
  name: string
  description?: string
  version?: string
  homepage?: string
  documentation?: string
  repository?: string
  entry_points: string[]
}

/**
 * The info endpoint's package metadata for a plugin. Undefined while the info
 * endpoint loads.
 */
export function usePluginPackageInfo(pluginName: string) {
  const info = useInfo()

  return useMemo(
    () =>
      (info.data?.plugin_packages as PluginPackageInfo[] | undefined)?.find(
        (candidate) => candidate.name === pluginName,
      ),
    [info.data, pluginName],
  )
}
