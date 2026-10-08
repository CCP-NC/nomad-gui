import {Box, Chip, Divider, Link, Stack, Typography} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {Link as RouterLink} from '@tanstack/react-router'

import {getProjectOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import AtAGlancePanel, {
  AtAGlanceDetailRow,
  AtAGlanceSectionHeader,
} from '../../components/page/AtAGlancePanel'
import {encodeURIPath} from '../../components/routing/utils'
import {EntryMetadataResponse} from '../../models/graphResponseModels'
import {formatDate} from '../../utils/date'

function getAuthorName(author: unknown): string | undefined {
  if (typeof author === 'string') return author
  if (!author || typeof author !== 'object') return undefined
  const user = author as {name?: unknown; email?: unknown; user_id?: unknown}
  const value = user.name || user.email || user.user_id
  return typeof value === 'string' ? value : undefined
}

export default function EntryDetailsPanel({
  entry,
}: {
  entry: EntryMetadataResponse
}) {
  const api = useApi()
  const {data: project} = useQuery({
    ...getProjectOptions(api!, String(entry.upload_id)),
    enabled: Boolean(api && entry.upload_id),
  })
  const doiId = project?.doi?.id
  const authors = [project?.main_author, ...(project?.coauthors ?? [])]
    .map(getAuthorName)
    .filter((name): name is string => !!name)

  return (
    <AtAGlancePanel>
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='Entry' />
        <AtAGlanceDetailRow
          copyable
          label='Name'
          value={String(entry.entry_name || '—')}
        />
        <AtAGlanceDetailRow
          copyable
          label='Type'
          value={String(entry.entry_type || '—')}
        />
        <Box sx={{display: 'flex', justifyContent: 'space-between', gap: 2}}>
          <Typography color='text.secondary' variant='body2'>
            Main file
          </Typography>
          <Typography
            sx={{overflowWrap: 'anywhere', textAlign: 'right'}}
            variant='body2'
          >
            {entry.upload_id && entry.mainfile ? (
              <Link
                component={RouterLink}
                to={`/projects/${entry.upload_id}/files/${encodeURIPath(String(entry.mainfile))}`}
              >
                {String(entry.mainfile)}
              </Link>
            ) : (
              '—'
            )}
          </Typography>
        </Box>
        <AtAGlanceDetailRow
          copyable
          label='Entry ID'
          value={String(entry.entry_id || '—')}
        />
      </Stack>
      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='Authors' />
        {authors.length ? (
          authors.map((name, index) => (
            <Typography key={`${name}-${index}`} variant='body2'>
              {name}
            </Typography>
          ))
        ) : (
          <Typography variant='body2'>—</Typography>
        )}
      </Stack>
      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='References' />
        {doiId ? (
          <Link
            href={`https://doi.org/${doiId}`}
            rel='noopener noreferrer'
            target='_blank'
            sx={{overflowWrap: 'anywhere'}}
            variant='body2'
          >
            {`https://doi.org/${doiId}`}
          </Link>
        ) : (
          <Typography variant='body2'>—</Typography>
        )}
      </Stack>
      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='Project' />
        <Box sx={{display: 'flex', justifyContent: 'space-between', gap: 2}}>
          <Typography color='text.secondary' variant='body2'>
            Project name
          </Typography>
          <Typography
            sx={{overflowWrap: 'anywhere', textAlign: 'right'}}
            variant='body2'
          >
            {entry.upload_id ? (
              <Link component={RouterLink} to={`/projects/${entry.upload_id}`}>
                {String(entry.upload_name || entry.upload_id)}
              </Link>
            ) : (
              '—'
            )}
          </Typography>
        </Box>
        <AtAGlanceDetailRow
          copyable
          label='Project ID'
          value={String(entry.upload_id || '—')}
        />
      </Stack>
      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='Processing' />
        <AtAGlanceDetailRow
          copyable
          label='Parser'
          value={String(entry.parser_name || '—')}
        />
        <AtAGlanceDetailRow
          copyable
          label='NOMAD version'
          value={String(entry.nomad_version || '—')}
        />
      </Stack>
      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='Timeline' />
        <AtAGlanceDetailRow
          label='Created'
          value={formatDate(entry.entry_create_time as string | undefined)}
        />
        <AtAGlanceDetailRow
          label='Last processed'
          value={formatDate(entry.complete_time as string | undefined)}
        />
      </Stack>
      <Divider />
      <AtAGlanceSectionHeader
        title='Publication'
        action={
          <Chip
            color={entry.published ? 'success' : 'default'}
            label={
              entry.published
                ? entry.with_embargo
                  ? 'Published · embargoed'
                  : 'Published'
                : 'Unpublished'
            }
            size='small'
          />
        }
      />
    </AtAGlancePanel>
  )
}
