import {Box, Chip, IconButton, Stack, Tooltip, Typography} from '@mui/material'
import type {KeyboardEvent, MouseEvent} from 'react'
import {useMemo} from 'react'

import {Metainfo, Section, globalMetainfo} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {SchemaIcon} from '../misc/icons'
import {useSchemaDrawer} from './SchemaDrawerContext'

type SchemaPackageViewProps = {
  value: JSONObject
}

function getSectionDefinitionEntries(value: JSONObject) {
  const sectionDefinitions = value.section_definitions
  if (Array.isArray(sectionDefinitions)) {
    return sectionDefinitions.map((section, index) => ({
      key: `${index}`,
      path: `definitions/section_definitions/${index}`,
      raw: section,
    }))
  }

  if (sectionDefinitions && typeof sectionDefinitions === 'object') {
    const entries = Object.entries(
      sectionDefinitions as Record<string, unknown>,
    )
    return entries.map(([key, section]) => ({
      key,
      path: `definitions/section_definitions/${key}`,
      raw: section,
    }))
  }

  return []
}

function getSectionLabel(section: Section, raw: unknown) {
  const rawName =
    raw && typeof raw === 'object'
      ? ((raw as JSONObject).label as string | undefined) ||
        ((raw as JSONObject).name as string | undefined)
      : undefined
  return section.label || rawName || section.name
}

function isEntryDataSection(section: Section) {
  return section.all_base_sections?.some(
    (baseSection) =>
      baseSection.m_def === 'nomad.datamodel.data.EntryData' ||
      baseSection.name === 'EntryData',
  )
}

function countLabel(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export default function SchemaPackageView({value}: SchemaPackageViewProps) {
  const schemaDrawer = useSchemaDrawer()
  const sections = useMemo(() => {
    const metainfo = new Metainfo({definitions: value}, globalMetainfo)
    const entries = getSectionDefinitionEntries(value)
    return entries.map(({key, path, raw}) => {
      const section = metainfo.resolveSectionDef(path)
      return {
        key,
        section,
        label: getSectionLabel(section, raw),
      }
    })
  }, [value])
  const packageName = (value.name as string | undefined) || 'Schema package'

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant='h3'>{packageName}</Typography>
        <Typography variant='body2' color='text.secondary'>
          {sections.length} section definition{sections.length === 1 ? '' : 's'}
        </Typography>
      </Box>
      <Stack sx={{borderTop: 1, borderColor: 'divider'}}>
        {sections.map(({key, section, label}) => (
          <Box
            key={key}
            role={schemaDrawer ? 'button' : undefined}
            tabIndex={schemaDrawer ? 0 : undefined}
            onClick={() => schemaDrawer?.openSchemaDrawer(section)}
            onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                schemaDrawer?.openSchemaDrawer(section)
              }
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              py: 1.25,
              borderBottom: 1,
              borderColor: 'divider',
              cursor: schemaDrawer ? 'pointer' : 'default',
              '&:hover': schemaDrawer
                ? {backgroundColor: 'action.hover'}
                : undefined,
              '&:hover .section-schema-btn': {visibility: 'visible'},
            }}
          >
            <Box sx={{flex: 1, minWidth: 0}}>
              <Typography variant='body2' sx={{fontWeight: 600}}>
                {label}
              </Typography>
              {section.m_def && (
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{fontFamily: 'monospace'}}
                >
                  {section.m_def}
                </Typography>
              )}
            </Box>
            {isEntryDataSection(section) && (
              <Chip label='Entry data' size='small' variant='outlined' />
            )}
            {section.quantities?.length > 0 && (
              <Chip
                label={countLabel(
                  section.quantities.length,
                  'quantity',
                  'quantities',
                )}
                size='small'
                variant='outlined'
              />
            )}
            {section.sub_sections?.length > 0 && (
              <Chip
                label={countLabel(section.sub_sections.length, 'subsection')}
                size='small'
                variant='outlined'
              />
            )}
            {schemaDrawer && (
              <Tooltip title='View section schema'>
                <IconButton
                  className='section-schema-btn'
                  size='small'
                  aria-label='View section schema'
                  sx={{visibility: 'hidden', flexShrink: 0}}
                  onClick={(event: MouseEvent<HTMLButtonElement>) => {
                    event.stopPropagation()
                    schemaDrawer.openSchemaDrawer(section)
                  }}
                >
                  <SchemaIcon fontSize='small' />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        ))}
      </Stack>
    </Stack>
  )
}
