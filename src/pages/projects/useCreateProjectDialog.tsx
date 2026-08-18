import {useQueryClient} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'
import {ReactNode, useCallback, useEffect, useRef, useState} from 'react'

import {useCreateProject, useEditProjectMetadata} from '../../api/mutations'
import {getProjectOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import UploadLimitExceededDialog from '../../components/upload/UploadLimitExceededDialog'
import {isUploadLimitExceededError} from '../../components/upload/uploadErrors'
import {useUploadLimit} from '../../hooks/useUploadLimit'
import CreateProjectDialog, {CreateProjectData} from './CreateProjectDialog'

export function useCreateProjectDialog(): {
  open: () => void
  dialog: ReactNode
  isProcessing: boolean
  isPending: boolean
} {
  const api = useApi()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const createProject = useCreateProject()
  const editProjectMetadata = useEditProjectMetadata()
  const {showError} = useSnackbar()
  const {isAtLimit} = useUploadLimit()
  const [isOpen, setIsOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isLimitExceededOpen, setIsLimitExceededOpen] = useState(false)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
    }
  }, [])

  const open = useCallback(() => {
    if (isAtLimit) {
      setIsLimitExceededOpen(true)
      return
    }
    setIsOpen(true)
  }, [isAtLimit])
  const close = useCallback(() => setIsOpen(false), [])

  const handleCreate = useCallback(
    async ({
      projectName,
      description,
      files,
      collaborators,
      groups,
    }: CreateProjectData) => {
      if (isProcessing) return

      setIsProcessing(true)
      let projectId = ''
      try {
        const result = await createProject.mutateAsync({projectName, files})
        if (!result.upload_id) {
          if (isMountedRef.current) {
            showError(new Error('Project creation did not return an upload ID.'))
          }
        } else {
          projectId = result.upload_id

          const processingStatuses = new Set([
            'PENDING',
            'RUNNING',
            'PROCESS',
            'READY',
            'WAITING_FOR_RESULT',
          ])
          let processStatus = ''
          let project: {
            process_running?: boolean
            process_status?: string
            last_status_message?: string
          }
          let counter = 0
          const maxRetries = 30 // 30 retries * 2 seconds = 60 seconds
          let processingError: string | null = null
          while (
            processingStatuses.has(processStatus) ||
            processStatus === ''
          ) {
            if (!isMountedRef.current) return

            const response = await queryClient.fetchQuery({
              ...getProjectOptions(api, projectId, true),
              staleTime: 0,
            })
            project = response.uploads?.[projectId] as typeof project
            processStatus = project.process_status ?? ''

            if (processStatus === 'FAILURE' || processStatus === 'FAILED') {
              processingError =
                project.last_status_message || 'Project processing failed.'
              break
            }
            if (!project.process_running || counter > maxRetries) break
            counter = counter + 1

            await new Promise((resolve) => setTimeout(resolve, 2000))

            if (!isMountedRef.current) return
          }

          if (processingError !== null) {
            if (isMountedRef.current) showError(new Error(processingError))
          } else if (
            isMountedRef.current &&
            ['SUCCESS', 'COMPLETED', 'READY'].includes(processStatus)
          ) {
            const coauthors = collaborators
              .filter(({role}) => role === 'coauthor')
              .map(({info}) => info.user_id)
              .filter((userId): userId is string => Boolean(userId))
            const reviewers = collaborators
              .filter(({role}) => role === 'reviewer')
              .map(({info}) => info.user_id)
              .filter((userId): userId is string => Boolean(userId))
            const coauthorGroups = groups
              .filter(({role}) => role === 'coauthor')
              .map(({info}) => info.group_id)
              .filter((groupId): groupId is string => Boolean(groupId))
            const reviewerGroups = groups
              .filter(({role}) => role === 'reviewer')
              .map(({info}) => info.group_id)
              .filter((groupId): groupId is string => Boolean(groupId))

            const metadata = {
              ...(description.trim() ? {description: description.trim()} : {}),
              ...(coauthors.length ? {coauthors} : {}),
              ...(reviewers.length ? {reviewers} : {}),
              ...(coauthorGroups.length
                ? {coauthor_groups: coauthorGroups}
                : {}),
              ...(reviewerGroups.length
                ? {reviewer_groups: reviewerGroups}
                : {}),
            }
            if (Object.keys(metadata).length > 0) {
              await editProjectMetadata.mutateAsync({
                projectId: projectId,
                edit: {metadata},
              })
            }
            close()
          }
        }
      } catch (error) {
        if (isMountedRef.current) {
          if (isUploadLimitExceededError(error)) {
            close()
            setIsLimitExceededOpen(true)
          } else {
            showError(error)
          }
        }
      }

      if (isMountedRef.current) setIsProcessing(false)
      if (projectId) {
        navigate({to: '/projects/$projectId', params: {projectId}})
      }
    },
    [
      api,
      close,
      createProject,
      editProjectMetadata,
      isProcessing,
      navigate,
      queryClient,
      showError,
    ],
  )

  return {
    open,
    isProcessing,
    isPending: createProject.isPending || editProjectMetadata.isPending,
    dialog: (
      <>
        <CreateProjectDialog
          open={isOpen}
          onClose={close}
          onSubmit={handleCreate}
          isProcessing={isProcessing}
          isPending={createProject.isPending || editProjectMetadata.isPending}
        />
        <UploadLimitExceededDialog
          open={isLimitExceededOpen}
          onClose={() => setIsLimitExceededOpen(false)}
        />
      </>
    ),
  }
}
