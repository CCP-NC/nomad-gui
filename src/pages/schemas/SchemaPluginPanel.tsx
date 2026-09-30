import {Stack, Typography} from '@mui/material'
import {useMemo} from 'react'

import {globalMetainfo} from '../../utils/metainfo'
import {getPluginSchemaSummary} from '../../utils/schemaBrowser'
import CountChip from './CountChip'
import SchemaPluginHeader from './SchemaPluginHeader'
import {countLabel} from './schemaCounts'
import {
  type PluginPackageInfo,
  usePluginPackageInfo,
} from './usePluginPackageInfo'

export type SchemaPluginPanelProps = {
  pluginName: string
  /** Replaces the info endpoint's metadata, e.g. for the built-in packages. */
  pluginPackage?: PluginPackageInfo
  /** The overline above the header. */
  label?: string
}

export default function SchemaPluginPanel({
  pluginName,
  pluginPackage,
  label,
}: SchemaPluginPanelProps) {
  const pluginPackageInfo = usePluginPackageInfo(pluginName)

  const summary = useMemo(
    () => getPluginSchemaSummary(pluginName, globalMetainfo),
    [pluginName],
  )

  return (
    <Stack spacing={4}>
      <SchemaPluginHeader
        pluginPackage={pluginPackage ?? pluginPackageInfo}
        label={label}
      />

      <Stack spacing={1.5}>
        <Typography variant='h6'>Schemas</Typography>
        <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
          <CountChip
            label={countLabel(
              summary.packageCount,
              'schema package',
              'schema packages',
            )}
          />
          <CountChip label={countLabel(summary.sectionCount, 'section')} />
          <CountChip
            label={countLabel(summary.quantityCount, 'quantity', 'quantities')}
          />
        </Stack>
      </Stack>
    </Stack>
  )
}
