import {Button, Chip, Stack, Typography} from '@mui/material'

import {OpenInNewIcon} from '../../components/misc/icons'
import type {PluginPackageInfo} from './usePluginPackageInfo'

export type SchemaPluginHeaderProps = {
  pluginPackage?: PluginPackageInfo
  label?: string
}

/** The plugin's version, description, and external links. */
export default function SchemaPluginHeader({
  pluginPackage,
  label = 'plugin',
}: SchemaPluginHeaderProps) {
  const links = [
    {label: 'Homepage', href: pluginPackage?.homepage},
    {label: 'Documentation', href: pluginPackage?.documentation},
    {label: 'Repository', href: pluginPackage?.repository},
  ].filter((link): link is {label: string; href: string} => Boolean(link.href))

  return (
    <Stack spacing={1.5}>
      <Stack direction='row' spacing={1} alignItems='center'>
        <Typography variant='overline' color='text.secondary'>
          {label}
        </Typography>
        {pluginPackage?.version && (
          <Chip
            label={`v${pluginPackage.version}`}
            size='small'
            variant='outlined'
          />
        )}
      </Stack>
      {pluginPackage?.description && (
        <Typography>{pluginPackage.description}</Typography>
      )}
      {links.length > 0 && (
        <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
          {links.map((link) => (
            <Button
              key={link.label}
              href={link.href}
              target='_blank'
              rel='noopener noreferrer'
              variant='outlined'
              size='small'
              endIcon={<OpenInNewIcon fontSize='small' />}
            >
              {link.label}
            </Button>
          ))}
        </Stack>
      )}
    </Stack>
  )
}
