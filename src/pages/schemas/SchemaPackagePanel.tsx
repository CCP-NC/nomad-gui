import {Chip, Stack, Typography} from '@mui/material'
import {useMemo} from 'react'

import {globalMetainfo} from '../../utils/metainfo'
import {getPackagePrefixStats} from '../../utils/schemaBrowser'

export type SchemaPackagePanelProps = {
  /** Package prefix, e.g. `runschema`, `nomad`. */
  prefix: string
  source?: string
}

function countLabel(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export default function SchemaPackagePanel({
  prefix,
  source,
}: SchemaPackagePanelProps) {
  const stats = useMemo(
    () => getPackagePrefixStats(prefix, globalMetainfo, source),
    [prefix, source],
  )

  return (
    <Stack spacing={2}>
      <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
        <Chip
          label={countLabel(stats.subPackageCount, 'package')}
          size='small'
          variant='outlined'
        />
        <Chip
          label={countLabel(stats.sectionCount, 'section')}
          size='small'
          variant='outlined'
        />
        <Chip
          label={countLabel(stats.quantityCount, 'quantity', 'quantities')}
          size='small'
          variant='outlined'
        />
      </Stack>
    </Stack>
  )
}
