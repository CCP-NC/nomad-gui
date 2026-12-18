import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {useQuery, useQueryClient, useSuspenseQuery} from '@tanstack/react-query'
import {Outlet, useParams, useSearch} from '@tanstack/react-router'
import {KeyboardEvent, useEffect, useRef, useState} from 'react'

import {useProjectNameEdit} from '../../api/mutations'
import {
  getOwnershipTransferStateOptions,
  getProjectOptions,
} from '../../api/queries'
import {queryKeys} from '../../api/queryKeys'
import useApi from '../../api/useApi'
import UploadStatus from '../../components/misc/UploadStatus'
import {
  AppIcon,
  CloseIcon,
  DescriptionOutlinedIcon,
  EditIcon,
  FormatListBulletedIcon,
  SaveIcon,
  ScienceIcon,
  SettingsIcon,
} from '../../components/misc/icons'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageHeader, PageHeaderTitle} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import ProjectProcessingActions from '../../components/project/ProjectProcessingActions'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import Value from '../../components/values/containers/Value'
import Text from '../../components/values/primitives/Text'
import {usePermissions} from '../../hooks/usePermissions'
import {UploadResponse} from '../../models/graphResponseModels'
import {Route as projectRoute} from '../../routes/projects/$projectId'
import {
  NMR_UPLOADED_EVENT,
  NmrMetadataDialog,
} from './NmrMetadataDialog'
import OwnershipActionButton from './ProjectOwnershipActionButton'

export default function ProjectPage() {
  const api = useApi()
  const client = useQueryClient()
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const {projectId} = projectRoute.useParams()
  const filesRouteData = useParams({
    // This looks hardcoded but it has proper type check provided
    // by tanstack
    from: '/projects/$projectId/files/$',
    shouldThrow: false,
  })
  const search = useSearch({
    from: '/projects/$projectId/files/$',
    shouldThrow: false,
  })
  const currentFilesPath = filesRouteData?._splat || ''
  const {data} = useSuspenseQuery({
    ...getProjectOptions(api!, projectId, true),
    refetchInterval: (query) => {
      const d = query.state.data as {process_running?: boolean} | undefined
      return d?.process_running ? 2000 : false
    },
  })

  const snackbar = useSnackbar()
  const permissions = usePermissions(data)
  const {
    published,
    with_embargo,
    process_status,
    upload_name,
    last_status_message,
    errors,
    warnings,
    complete_time,
    n_entries,
    processing_successful,
    processing_failed,
  } = data
  const isOwner = permissions.isMainAuthor
  const {data: incomingTransferState} = useQuery({
    ...getOwnershipTransferStateOptions(api!, 'upload', projectId, 'incoming'),
    enabled: Boolean(api) && !isOwner,
  })
  const hasPendingOwnershipRequest = incomingTransferState?.pending === true

  const basePath = `/projects/${projectId}`
  const filesPath = `${basePath}/files`
  const entriesPath = `${basePath}/entries`
  const settingsPath = `${basePath}/settings`
  const [isEditingProjectName, setIsEditingProjectName] = useState(false)
  const [projectNameDraft, setProjectNameDraft] = useState<string | undefined>(
    upload_name || undefined,
  )
  const projectNameInputRef = useRef<HTMLInputElement>(null)
  const projectNameEditButtonRef = useRef<HTMLButtonElement>(null)
  const wasEditingProjectName = useRef(false)
  const [isSavingName, setIsSavingName] = useState(false)
  const [nmrMetadataOpen, setNmrMetadataOpen] = useState(false)
  const [justUploadedMagres, setJustUploadedMagres] = useState<string[]>([])
  const {mutateAsync: editProjectName, isPending: isSavingProjectName} =
    useProjectNameEdit()

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (
        event as CustomEvent<{projectId?: string; magresPaths?: string[]}>
      ).detail
      if (detail?.projectId === projectId && detail.magresPaths?.length) {
        setJustUploadedMagres(detail.magresPaths)
        setNmrMetadataOpen(true)
      }
    }
    window.addEventListener(NMR_UPLOADED_EVENT, handler)
    return () => window.removeEventListener(NMR_UPLOADED_EVENT, handler)
  }, [projectId])

  const {add: addRecent} = useRecent<RecentItemProps>('projects.recent')
  useEffect(() => {
    addRecent(projectId, {
      id: projectId,
      title: upload_name,
      path: basePath,
      lastVisited: new Date(),
    })
  }, [addRecent, projectId, upload_name, basePath])

  useEffect(() => {
    if (!isEditingProjectName) {
      setProjectNameDraft(upload_name || undefined)
    }
  }, [upload_name, isEditingProjectName])

  useEffect(() => {
    if (isEditingProjectName) {
      wasEditingProjectName.current = true
      projectNameInputRef.current?.focus()
      return
    }
    if (wasEditingProjectName.current) {
      wasEditingProjectName.current = false
      projectNameEditButtonRef.current?.focus()
    }
  }, [isEditingProjectName])

  // Poll the project data if the project is still processing
  useEffect(() => {
    if (process_status !== 'PENDING') return

    // This variable is used to stop the polling when the component unmounts
    let active = true

    const poll = async () => {
      while (active) {
        try {
          const result = await client.fetchQuery({
            ...getProjectOptions(api, projectId, true),
            // Prevents from getting a cached result
            staleTime: 0,
          })
          const project = result.uploads?.[projectId] as UploadResponse
          client.invalidateQueries({
            queryKey: queryKeys.project.files(projectId),
          })
          if (project?.process_status !== 'PENDING') break
        } catch {
          break
        }
        // Wait 2s before next poll
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }
    }

    poll()

    return () => {
      active = false
    }
  }, [process_status, projectId, client, api, currentFilesPath, search])

  // Finalize project name edit when background processing completes
  useEffect(() => {
    if (!isSavingName) return

    if (process_status === 'SUCCESS') {
      setIsSavingName(false)
      setIsEditingProjectName(false)
      snackbar.showSnackbar('Project name updated successfully.', {
        variant: 'success',
      })
    } else if (process_status === 'FAILURE' || process_status === 'FAILED') {
      setIsSavingName(false)
      snackbar.showError(
        last_status_message || 'Failed to update project name.',
      )
    }
  }, [process_status, isSavingName, last_status_message, snackbar])

  const handleProjectNameInput = (value: string | undefined) => {
    setProjectNameDraft(value === '' ? undefined : value)
  }

  const handleProjectNameSave = async () => {
    const inputValue = projectNameInputRef.current?.value
    const nextProjectName = (inputValue ?? projectNameDraft ?? '').trim()
    const payloadProjectName =
      nextProjectName === '' ? undefined : nextProjectName

    if (payloadProjectName === (upload_name || undefined)) {
      setIsEditingProjectName(false)
      return
    }

    setIsSavingName(true)

    try {
      await editProjectName({
        projectId,
        projectName: payloadProjectName,
      })
    } catch (error) {
      setIsSavingName(false)
      snackbar.showError(error)
    }
  }

  const handleProjectNameEditStart = () => {
    setProjectNameDraft(upload_name || undefined)
    setIsEditingProjectName(true)
  }

  const handleProjectNameEditCancel = () => {
    setProjectNameDraft(upload_name || undefined)
    setIsEditingProjectName(false)
  }

  const handleProjectNameInputKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      void handleProjectNameSave()
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      handleProjectNameEditCancel()
    }
  }

  const projectNameActions = permissions.canWrite ? (
    isEditingProjectName ? (
      <>
        <Tooltip title={isSavingName ? 'Saving...' : 'Save project name'}>
          <span>
            <IconButton
              aria-label='Save project name'
              tabIndex={0}
              size='small'
              disabled={isSavingProjectName || isSavingName}
              onClick={handleProjectNameSave}
            >
              {isSavingName ? <CircularProgress size={18} /> : <SaveIcon />}
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title='Cancel editing'>
          <span>
            <IconButton
              aria-label='Cancel editing project name'
              tabIndex={0}
              size='small'
              disabled={isSavingProjectName || isSavingName}
              onClick={handleProjectNameEditCancel}
            >
              <CloseIcon />
            </IconButton>
          </span>
        </Tooltip>
      </>
    ) : (
      <Tooltip title='Edit project name'>
        <span>
          <IconButton
            ref={projectNameEditButtonRef}
            aria-label='Edit project name'
            tabIndex={0}
            size='small'
            onClick={handleProjectNameEditStart}
          >
            <EditIcon />
          </IconButton>
        </span>
      </Tooltip>
    )
  ) : undefined

  const projectNameValue = (
    <Value
      label='Project name'
      value={isEditingProjectName ? projectNameDraft : upload_name}
      editable={permissions.canWrite && !isSavingProjectName && !isSavingName}
      edit={isEditingProjectName}
      onChange={handleProjectNameInput}
      inputRef={projectNameInputRef}
      actions={projectNameActions}
      actionsPlacement='inline'
      fullWidth
    >
      <Text
        variant='h1'
        inputProps={{
          autoFocus: isEditingProjectName,
          onKeyDown: handleProjectNameInputKeyDown,
        }}
        placeholder='Unnamed Project'
      />
    </Value>
  )

  const projectStatus = (
    <>
      <UploadStatus
        published={published}
        with_embargo={with_embargo}
        variant={isSmallScreen ? 'icon' : 'default'}
        {...permissions}
      />
    </>
  )

  const processingActions = (
    <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
      {permissions.canWrite && (
        <Button
          size='small'
          variant='outlined'
          startIcon={<ScienceIcon />}
          onClick={() => {
            setJustUploadedMagres([])
            setNmrMetadataOpen(true)
          }}
        >
          NMR Metadata
        </Button>
      )}
      <ProjectProcessingActions
        processRunning={process_status === 'PENDING'}
        processInfo={{
          process_status: process_status,
          last_status_message: last_status_message,
          errors: errors,
          warnings: warnings,
          complete_time: complete_time,
          n_entries: n_entries,
          processing_successful: processing_successful,
          processing_failed: processing_failed,
        }}
        projectId={projectId}
        disabled={!permissions.canWrite}
      />
    </Box>
  )

  const ownershipActionButton =
    !isOwner && hasPendingOwnershipRequest ? (
      <OwnershipActionButton
        project={data}
        transferId={incomingTransferState?.transfer_id}
        sourceUserId={incomingTransferState?.source_user_id}
      />
    ) : null

  return (
    <Page>
      <PageHeader
        sx={{borderBottomWidth: {xs: 0, sm: 1}}}
        title={
          <PageActions
            disableMargin
            sm={{
              left: (
                <>
                  {/* Own row on xs, shares the row with the actions from sm.
                      Done with sx instead of an sm layout so the name input
                      and its ref are only mounted once. */}
                  <PageHeaderTitle
                    sx={{
                      mt: 0,
                      minWidth: 0,
                      flex: {sm: '1 1 100%', md: '1 1 0'},
                    }}
                  >
                    {projectNameValue}
                  </PageHeaderTitle>
                  {ownershipActionButton}
                  {projectStatus}
                </>
              ),
              right: processingActions,
            }}
          />
        }
      />
      <PageTabs>
        <PageTab
          href={basePath}
          label='Overview'
          icon={<FormatListBulletedIcon />}
        />
        <PageTab
          href={filesPath}
          label='Files'
          icon={<DescriptionOutlinedIcon />}
        />
        <PageTab href={entriesPath} label='Entries' icon={<AppIcon />} />
        {(permissions.isMainAuthor || permissions.isCoauthor) && (
          <PageTab
            href={settingsPath}
            label='Settings'
            icon={<SettingsIcon />}
          />
        )}
      </PageTabs>
      <Outlet />
      <NmrMetadataDialog
        open={nmrMetadataOpen}
        projectId={projectId}
        initialMagresPaths={justUploadedMagres}
        onClose={() => setNmrMetadataOpen(false)}
      />
    </Page>
  )
}
