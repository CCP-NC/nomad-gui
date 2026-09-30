import {Stack, Typography} from '@mui/material'

import type {SchemaGroup} from '../../utils/schemaBrowser'

export type SchemaGroupPanelProps = {
  group: SchemaGroup
}

/** Placeholder overview for a plugin or package tree node. */
export default function SchemaGroupPanel({group}: SchemaGroupPanelProps) {
  return (
    <Stack spacing={1}>
      <Typography variant='overline' color='text.secondary'>
        {group.kind}
      </Typography>
      <Typography color='text.secondary'>
        {group.kind === 'plugin'
          ? 'Select one of its packages from the tree to browse its sections.'
          : 'Select one of its sections from the tree to see its definition.'}
      </Typography>
    </Stack>
  )
}
