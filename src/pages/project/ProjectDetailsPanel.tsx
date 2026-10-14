import {
  Box,
  Chip,
  Divider,
  IconButton,
  Link,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {Link as RouterLink} from '@tanstack/react-router'
import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {useResizeDetector} from 'react-resize-detector'

import {useEditProjectMetadata} from '../../api/mutations'
import {
  getGroupsByIdsOptions,
  getProjectEntryTypeCountOptions,
} from '../../api/queries'
import useApi from '../../api/useApi'
import ShowMoreButton from '../../components/buttons/ShowMoreButton'
import {CheckIcon, CloseIcon, EditIcon} from '../../components/misc/icons'
import AtAGlancePanel, {
  AtAGlanceDetailRow,
  AtAGlanceSectionHeader,
} from '../../components/page/AtAGlancePanel'
import {DoiChip} from '../../components/project/DoiChip'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import config from '../../config'
import {UploadResponse} from '../../models/graphResponseModels'
import {RestUserGroup} from '../../models/groupTypes'
import {formatDate} from '../../utils/date'

type ProjectDetailsPanelProps = {
  project: UploadResponse
  canWrite?: boolean
  /** Only the main author can assign a DOI. */
  isMainAuthor?: boolean
}

function getLicenseUrl(license?: string) {
  const normalized = license?.trim().toLowerCase()
  if (!normalized) return undefined
  if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
    return license
  }

  const urls: Record<string, string> = {
    'cc by 4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'cc by-nc 4.0': 'https://creativecommons.org/licenses/by-nc/4.0/',
    'cc by-sa 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
    'cc by-nc-sa 4.0': 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    'cc0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  }
  return urls[normalized]
}

function getGroupCollaborators(groups: RestUserGroup[]) {
  return groups.map((group) => ({
    id: group.group_id,
    name: group.group_name || group.group_id,
  }))
}

function CollaboratorRow({
  label,
  users,
  groups,
}: {
  label: string
  users: UploadResponse['coauthors']
  groups: {id: string; name?: string}[]
}) {
  return (
    <Box sx={{display: 'flex', justifyContent: 'space-between', gap: 2}}>
      <Typography color='text.secondary' variant='body2'>
        {label}
      </Typography>
      <Stack alignItems='flex-end' spacing={0.25}>
        {users?.map((user) => (
          <Typography
            key={user.user_id ?? user.email ?? user.name}
            noWrap
            variant='body2'
          >
            {user.name || user.email || 'Unnamed user'}
          </Typography>
        ))}
        {groups.map((group) => (
          <Typography key={group.id} noWrap variant='body2'>
            {group.name || group.id}
          </Typography>
        ))}
      </Stack>
    </Box>
  )
}

// Five lines at lineHeight 1.43 matches the height the description used to be
// clipped to. The -webkit-box form is what makes the browser add the ellipsis.
const DESCRIPTION_CLAMP_LINES = 5
const descriptionClampSx = {
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: DESCRIPTION_CLAMP_LINES,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
} as const

export default function ProjectDetailsPanel({
  project,
  canWrite = false,
  isMainAuthor = false,
}: ProjectDetailsPanelProps) {
  const api = useApi()
  const {mutateAsync: editProjectMetadata, isPending: isSaving} =
    useEditProjectMetadata()
  const snackbar = useSnackbar()
  const [editingDescription, setEditingDescription] = useState(false)
  const descriptionEditButtonRef = useRef<HTMLButtonElement>(null)
  const descriptionInputRef = useRef<HTMLInputElement>(null)
  const wasEditingDescription = useRef(false)
  const [descriptionDraft, setDescriptionDraft] = useState(
    project.description ?? '',
  )
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const [descriptionOverflows, setDescriptionOverflows] = useState(false)
  const {ref: descriptionRef, width: descriptionWidth} =
    useResizeDetector<HTMLElement>()
  const {data: entryTypeCount = 0} = useQuery(
    getProjectEntryTypeCountOptions(api!, project.upload_id!),
  )
  const groupIds = [
    ...(project.coauthor_groups ?? []),
    ...(project.reviewer_groups ?? []),
  ].filter((id, index, ids) => id !== 'all' && ids.indexOf(id) === index)
  // TODO: Have the backend return GroupResponse objects for collaborator groups,
  // matching UserResponse collaborators, instead of requiring a second lookup by ID.
  const {data: groups = []} = useQuery(getGroupsByIdsOptions(api!, groupIds))
  const coauthorGroups = getGroupCollaborators(
    groups.filter((group) => project.coauthor_groups?.includes(group.group_id)),
  )
  const reviewerGroups = getGroupCollaborators(
    groups.filter((group) => project.reviewer_groups?.includes(group.group_id)),
  )

  useEffect(() => {
    if (editingDescription) {
      wasEditingDescription.current = true
      descriptionInputRef.current?.focus()
      return
    }
    if (wasEditingDescription.current) {
      wasEditingDescription.current = false
      descriptionEditButtonRef.current?.focus()
    }
  }, [editingDescription])
  const publicationLabel = project.published
    ? project.with_embargo
      ? 'Published · embargoed'
      : 'Published'
    : 'Unpublished'
  const licenseUrl = getLicenseUrl(project.license)
  const description = project.description ?? ''

  useLayoutEffect(() => {
    const element = descriptionRef.current
    // Only measure while clamped: once expanded the text no longer overflows,
    // but the toggle has to stay so it can be collapsed again.
    if (!element || descriptionExpanded) return
    // Small tolerance for sub-pixel rounding.
    setDescriptionOverflows(element.scrollHeight - element.clientHeight > 1)
  }, [
    description,
    descriptionExpanded,
    descriptionRef,
    descriptionWidth,
    editingDescription,
  ])

  const handleSaveDescription = async () => {
    try {
      await editProjectMetadata({
        projectId: project.upload_id!,
        edit: {metadata: {description: descriptionDraft}},
      })
      setEditingDescription(false)
      setDescriptionExpanded(false)
    } catch (error) {
      snackbar.showError(error)
    }
  }

  return (
    <AtAGlancePanel>
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='About' />
        <AtAGlanceDetailRow
          copyable
          label='Project ID'
          value={String(project.upload_id || '—')}
        />
        <Box sx={{alignItems: 'center', display: 'flex', gap: 1}}>
          <Typography color='text.secondary' sx={{flex: 1}} variant='body2'>
            Description
          </Typography>
          {canWrite &&
            (editingDescription ? (
              <>
                <Tooltip title='Cancel editing'>
                  <IconButton
                    aria-label='Cancel editing project description'
                    tabIndex={0}
                    disabled={isSaving}
                    onClick={() => setEditingDescription(false)}
                    size='small'
                  >
                    <CloseIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
                <Tooltip title='Save description'>
                  <IconButton
                    aria-label='Save project description'
                    tabIndex={0}
                    disabled={isSaving}
                    onClick={handleSaveDescription}
                    size='small'
                  >
                    <CheckIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
              </>
            ) : (
              <Tooltip title='Edit project description'>
                <IconButton
                  ref={descriptionEditButtonRef}
                  aria-label='Edit project description'
                  tabIndex={0}
                  onClick={() => {
                    setDescriptionDraft(description)
                    setEditingDescription(true)
                  }}
                  size='small'
                >
                  <EditIcon fontSize='small' />
                </IconButton>
              </Tooltip>
            ))}
        </Box>
        {editingDescription ? (
          <TextField
            inputRef={descriptionInputRef}
            aria-label='Project description'
            autoFocus
            fullWidth
            multiline
            minRows={5}
            maxRows={10}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                setEditingDescription(false)
              }
            }}
            value={descriptionDraft}
            onChange={(event) => setDescriptionDraft(event.target.value)}
          />
        ) : (
          <>
            <Typography
              ref={descriptionRef}
              sx={{
                lineHeight: 1.43,
                whiteSpace: 'pre-wrap',
                ...(descriptionExpanded ? {} : descriptionClampSx),
              }}
              variant='body2'
            >
              {description || '—'}
            </Typography>
            {description && descriptionOverflows && (
              <ShowMoreButton
                expanded={descriptionExpanded}
                onToggle={setDescriptionExpanded}
                sx={{alignSelf: 'flex-start'}}
              />
            )}
          </>
        )}
      </Stack>
      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='Collaborators' />
        {project.coauthors?.length || coauthorGroups.length ? (
          <CollaboratorRow
            groups={coauthorGroups}
            label='Co-authors'
            users={project.coauthors}
          />
        ) : null}
        {project.reviewers?.length || reviewerGroups.length ? (
          <CollaboratorRow
            groups={reviewerGroups}
            label='Reviewers'
            users={project.reviewers}
          />
        ) : null}
        {!project.coauthors?.length &&
        !project.reviewers?.length &&
        !coauthorGroups.length &&
        !reviewerGroups.length ? (
          <Typography color='text.secondary' variant='body2'>
            No collaborators
          </Typography>
        ) : null}
      </Stack>
      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='License' />
        {licenseUrl ? (
          <Link
            href={licenseUrl}
            rel='noopener noreferrer'
            target='_blank'
            variant='body2'
          >
            {project.license}
          </Link>
        ) : (
          <Typography variant='body2'>{project.license || '—'}</Typography>
        )}
      </Stack>
      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='Timeline' />
        <AtAGlanceDetailRow
          label='Created'
          value={formatDate(project.upload_create_time)}
        />
        <AtAGlanceDetailRow
          label='Last processed'
          value={formatDate(project.complete_time)}
        />
      </Stack>

      <Divider />
      <Stack spacing={1}>
        <AtAGlanceSectionHeader title='Statistics' />
        <AtAGlanceDetailRow label='Entries' value={project.n_entries ?? 0} />
        <AtAGlanceDetailRow label='Entry types' value={entryTypeCount} />
        {/* TODO: Add file count and total file size when available in project metadata. */}
      </Stack>

      <Divider />
      <AtAGlanceSectionHeader
        action={
          <Chip
            color={project.published ? 'success' : 'default'}
            label={publicationLabel}
            size='small'
          />
        }
        title='Publication'
      />
      {project.doi?.id && <DoiChip doiId={project.doi.id} />}
      {project.published && project.publish_time && (
        <AtAGlanceDetailRow
          label='Published'
          value={formatDate(project.publish_time)}
        />
      )}
      {!project.published &&
        project.upload_id &&
        isMainAuthor &&
        config?.datacite?.enabled && (
          <Typography color='text.secondary' variant='body2'>
            Publish to get a citable DOI —{' '}
            <Link
              component={RouterLink}
              to={`/projects/${project.upload_id}/settings`}
              underline='hover'
            >
              go to Settings
            </Link>
          </Typography>
        )}
    </AtAGlancePanel>
  )
}
