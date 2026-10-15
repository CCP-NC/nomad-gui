import {Button} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {ReactNode, useCallback, useEffect, useRef, useState} from 'react'

import {
  useCreateProject,
  useEditProjectMetadata,
  useFileUpload,
} from '../../api/mutations'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import UploadLimitExceededDialog from '../../components/upload/UploadLimitExceededDialog'
import {isUploadLimitExceededError} from '../../components/upload/uploadErrors'
import {useUploadLimit} from '../../hooks/useUploadLimit'
import CreateProjectDialog, {
  CreateProjectData,
  CreateProjectProgress,
} from './CreateProjectDialog'

export function useCreateProjectDialog(): {
  open: () => void
  dialog: ReactNode
  isCreating: boolean
  isPending: boolean
} {
  const navigate = useNavigate()
  const createProject = useCreateProject()
  const editProjectMetadata = useEditProjectMetadata()
  const uploadFiles = useFileUpload('')
  const {showError, showSnackbar} = useSnackbar()
  const {isAtLimit} = useUploadLimit()
  const [isOpen, setIsOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [progress, setProgress] = useState<CreateProjectProgress | null>(null)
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

  const handleCreate = async ({
    projectName,
    description,
    files,
    collaborators,
    groups,
  }: CreateProjectData) => {
    if (isCreating) return

    setIsCreating(true)
    setProgress({step: 'creating'})
    let projectId = ''
    let failedStep = 'save project details'
    try {
      // Save collaborators before uploading files starts processing. A new tab
      // can then load the project without depending on this tab's polling loop.
      const result = await createProject.mutateAsync({projectName})
      if (!result.upload_id) {
        if (isMountedRef.current) {
          showError(new Error('Project creation did not return an upload ID.'))
        }
      } else {
        projectId = result.upload_id
        const coauthors: string[] = []
        const reviewers: string[] = []
        for (const {role, info} of collaborators) {
          if (!info.user_id) continue
          if (role === 'coauthor') coauthors.push(info.user_id)
          if (role === 'reviewer') reviewers.push(info.user_id)
        }

        const coauthorGroups: string[] = []
        const reviewerGroups: string[] = []
        for (const {role, info} of groups) {
          if (!info.group_id) continue
          if (role === 'coauthor') coauthorGroups.push(info.group_id)
          if (role === 'reviewer') reviewerGroups.push(info.group_id)
        }

        const metadata = {
          ...(description.trim() ? {description: description.trim()} : {}),
          ...(coauthors.length ? {coauthors} : {}),
          ...(reviewers.length ? {reviewers} : {}),
          ...(coauthorGroups.length ? {coauthor_groups: coauthorGroups} : {}),
          ...(reviewerGroups.length ? {reviewer_groups: reviewerGroups} : {}),
        }
        if (Object.keys(metadata).length > 0) {
          await editProjectMetadata.mutateAsync({
            projectId,
            edit: {metadata},
            waitForProcessing: true,
          })
        }

        if (files.length > 0) {
          failedStep = 'upload project files'
          setProgress({step: 'uploading', value: 0})
          await uploadFiles.mutateAsync({
            projectId,
            targetPath: '',
            files,
            onUploadProgress: ({loaded, total}) => {
              if (!total || !isMountedRef.current) return
              setProgress({step: 'uploading', value: (loaded * 100) / total})
            },
          })
        }
        if (isMountedRef.current) {
          setIsOpen(false)
          navigate({to: '/projects/$projectId', params: {projectId}})
        }
      }
    } catch (error) {
      if (isMountedRef.current) {
        if (projectId) {
          const reason =
            error instanceof Error ? error.message : 'Unknown error.'
          showSnackbar(
            <>
              Project created, but failed to {failedStep}: {reason}{' '}
              <Button
                color='inherit'
                size='small'
                onClick={() =>
                  navigate({to: '/projects/$projectId', params: {projectId}})
                }
              >
                Open project
              </Button>
            </>,
            {variant: 'error', duration: 10000},
          )
        } else if (isUploadLimitExceededError(error)) {
          setIsOpen(false)
          setIsLimitExceededOpen(true)
        }
      }
    }
    if (isMountedRef.current) {
      setIsCreating(false)
      setProgress(null)
    }
  }
  const isPending =
    createProject.isPending ||
    editProjectMetadata.isPending ||
    uploadFiles.isPending

  return {
    open,
    isCreating,
    isPending,
    dialog: (
      <>
        <CreateProjectDialog
          open={isOpen}
          onClose={() => setIsOpen(false)}
          onSubmit={handleCreate}
          isCreating={isCreating}
          isPending={isPending}
          progress={progress}
        />
        <UploadLimitExceededDialog
          open={isLimitExceededOpen}
          onClose={() => setIsLimitExceededOpen(false)}
        />
      </>
    ),
  }
}
