import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import {encodeURIPath} from '../components/routing/utils'
import {useSnackbar} from '../components/snackbar/useSnackbar'
import {isUploadLimitExceededError} from '../components/upload/uploadErrors'
import {usePruneLocalItem} from '../components/userStorage/usePruneLocalItem'
import {ActionAssetRef} from '../hooks/useActions'
import {UploadProcData} from '../models/UploadProcDataQueryResponse'
import {UploadResponse as ProjectResponse} from '../models/graphResponseModels'
import {RestUserGroupEdit} from '../models/groupTypes'
import type {OwnershipTransferActionResponse} from '../models/ownershipTransferActionResponseModels'
import type {OwnershipTransferCreateRequest} from '../models/ownershipTransferCreateRequestModels'
import type {OwnershipTransferResource} from '../models/ownershipTransferResourceModels'
import type {OwnershipTransferRespondRequest} from '../models/ownershipTransferRespondRequestModels'
import {
  PersonalAccessTokenCreateRequest,
  PersonalAccessTokenMutationResponse,
} from '../models/patModels'
import {invalidateSchemaRuntimeForUpload} from '../utils/schemaPackages'
import {getRelativePath} from '../utils/utils'
import {RequestBody} from './ApiContext'
import {ApiError} from './ApiProvider'
import {queryKeys} from './queryKeys'
import useApi from './useApi'

function invalidateUploadSchemaState(
  queryClient: QueryClient,
  projectId: string,
) {
  invalidateSchemaRuntimeForUpload(projectId)
  queryClient.invalidateQueries({queryKey: queryKeys.entrySchemas.all})
  queryClient.invalidateQueries({queryKey: queryKeys.schemaPackage.all})
}

/**
 * Hook for triggering project reprocessing.
 */
export function useProjectProcess(projectId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.post(`/uploads/${projectId}/action/process`),
    onSuccess: () => {
      invalidateUploadSchemaState(queryClient, projectId)
      queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

/**
 * Hook for stopping project processing.
 */
export function useProjectStopProcessing(projectId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.post(`/uploads/${projectId}/action/stop-processing`),
    onSuccess: () => {
      invalidateUploadSchemaState(queryClient, projectId)
      queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

export type UploadProgressEvent = {
  loaded: number
  total?: number
}

type FileUploadMutationParams = {
  // `raw/` in targetPath will be interpreted as a directory
  targetPath: string
  files: FileList | File[]
  onUploadProgress?: (progressEvent: UploadProgressEvent) => void
  overwriteIfExists?: boolean
  triggerProcessing?: boolean
  /**
   * Overrides the hook's projectId, for cases where the project is created
   * just before uploading and its id isn't known at render time.
   */
  projectId?: string
  skipInvalidation?: boolean
  autoDecompress?: boolean
}

/**
 * Hook for uploading files to a project.
 */
export function useFileUpload(defaultProjectId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    retry: (failureCount, error) => {
      if (error instanceof ApiError) {
        if (
          error.statusCode === 400 &&
          error.message.includes(
            'The upload is currently blocked by another process.',
          )
        )
          return failureCount < 10
      }
      return false
    },
    mutationFn: ({
      targetPath,
      files,
      onUploadProgress,
      overwriteIfExists,
      projectId = defaultProjectId,
      triggerProcessing,
      autoDecompress,
    }: FileUploadMutationParams) => {
      const formData = new FormData()
      Array.from(files).forEach((file) => {
        if (getRelativePath(file).includes('/'))
          throw Error('Uploading directories is not allowed.')
        formData.append('file', file)
      })

      const query =
        triggerProcessing === false ? '?trigger_processing=false' : ''
      return api.put(
        `uploads/${projectId}/raw/${targetPath}${query}`,
        formData,
        {
          onUploadProgress,
        },
        {
          overwrite_if_exists: overwriteIfExists,
          trigger_processing: triggerProcessing,
          auto_decompress: autoDecompress,
        },
      )
    },
    onSuccess: (
      _data,
      {
        skipInvalidation = false,
        projectId = defaultProjectId,
      }: FileUploadMutationParams = {} as FileUploadMutationParams,
    ) => {
      if (skipInvalidation) return

      invalidateUploadSchemaState(queryClient, projectId)
      queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

/**
 * Hook for editing a group.
 */
export function useGroupEdit(groupId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (editData: RestUserGroupEdit) => {
      return api.post(
        `groups/${groupId}/edit`,
        editData as Record<string, unknown>,
        undefined,
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: queryKeys.group(groupId)})
      queryClient.invalidateQueries({queryKey: queryKeys.groups.all})
    },
  })
}

/**
 * Hook for deleting a group.
 */
export function useDeleteGroup(groupId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => {
      return api.delete(`groups/${groupId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: queryKeys.group(groupId)})
      queryClient.invalidateQueries({queryKey: queryKeys.groups.all})
    },
  })
}

export type ProjectTransferParams = {
  embargo_length: string
  auth_token: string
  target_deployment_url: string
  include_raw_files?: boolean
  include_archive_files?: boolean
  include_datasets?: boolean
  include_schemas?: boolean
}

export type OwnershipTransferParams = Pick<
  OwnershipTransferCreateRequest,
  'target_user' | 'target_user_type'
>

export type OwnershipMutationRequest =
  | {
      action: 'transfer'
      payload: OwnershipTransferParams
    }
  | {
      action: OwnershipTransferRespondRequest['action']
      transfer_id: string
    }
  | {
      action: 'cancel'
      transfer_id: string
    }

/**
 * Hook for transferring a project to an external deployment.
 */
export function useProjectTransfer(projectId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: ProjectTransferParams) => {
      return api.post(`uploads/${projectId}/action/transfer`, params)
    },
    // Awaited so that the mutation stays pending until the project reports
    // the finished transfer.
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

/**
 * Hook for ownership actions on a resource.
 */
export function useOwnership(
  resourceType: 'upload' | 'group',
  resourceId: string,
) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (
      request: OwnershipMutationRequest,
    ): Promise<OwnershipTransferResource | OwnershipTransferActionResponse> => {
      const base = '/ownership-transfers'

      if (request.action === 'transfer') {
        const payload: OwnershipTransferCreateRequest = {
          resource_type: resourceType,
          resource_id: resourceId,
          ...request.payload,
        }
        return api.post(
          base,
          payload as unknown as RequestBody,
        ) as Promise<OwnershipTransferResource>
      }

      if (request.action === 'accept' || request.action === 'refuse') {
        const payload: OwnershipTransferRespondRequest = {
          action: request.action,
        }
        return api.post(
          `${base}/${request.transfer_id}/respond?resource_type=${resourceType}`,
          payload as unknown as RequestBody,
        ) as Promise<OwnershipTransferActionResponse>
      }

      return api.post(
        `${base}/${request.transfer_id}/cancel?resource_type=${resourceType}`,
      ) as Promise<OwnershipTransferActionResponse>
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.ownership.transferStateByResource(
          resourceType,
          resourceId,
        ),
      })
      queryClient.invalidateQueries({
        queryKey: queryKeys.ownership.transferStateByResourceDirection(
          resourceType,
          resourceId,
          'incoming',
        ),
      })

      if (resourceType === 'upload') {
        queryClient.invalidateQueries({
          queryKey: queryKeys.project.detail(resourceId),
        })
        queryClient.invalidateQueries({queryKey: queryKeys.projects.all})
      } else {
        queryClient.invalidateQueries({queryKey: queryKeys.group(resourceId)})
        queryClient.invalidateQueries({queryKey: queryKeys.groups.all})
      }
    },
  })
}

/**
 * Hook for assigning a DOI for a project at DataCite.
 */
export function useAssignProjectDoi() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({projectId}: {projectId: string}) => {
      return api.post(`uploads/${projectId}/action/assign-doi`)
    },
    // Awaited so that the mutation stays pending until the project reports
    // the assigned DOI.
    onSuccess: async (_, {projectId}) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

type PublishProjectArgs = {
  projectId: string
  embargoLength: number
}

/**
 * Hook for publishing a project.
 */
export function usePublishProject() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({projectId, embargoLength}: PublishProjectArgs) => {
      return api.post(
        `uploads/${projectId}/action/publish?embargo_length=${embargoLength}&to_central_nomad=false&wait_for_processing=false`,
      )
    },
    // Awaited so that the mutation stays pending until the project reports
    // the started process.
    onSuccess: async (_, {projectId}) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

/**
 * Hook for lifting the embargo for a project.
 */
export function useLiftProjectEmbargo() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({projectId}: {projectId: string}) => {
      return api.post(`uploads/${projectId}/edit?wait_for_processing=false`, {
        metadata: {embargo_length: 0},
      })
    },
    // Awaited so that the mutation stays pending until the project reports
    // the started process.
    onSuccess: async (_, {projectId}) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

type EditProjectNameArgs = {
  projectId: string
  projectName?: string
}

/**
 * Hook for editing a project's name.
 */
export function useProjectNameEdit() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({projectId, projectName}: EditProjectNameArgs) => {
      return api.post(
        `uploads/${projectId}/edit?wait_for_processing=false`,
        {
          metadata: {
            // The backend treats empty strings as an explicit clear for scalar fields.
            upload_name: projectName === undefined ? '' : projectName,
          },
        },
        undefined,
      )
    },
    onSuccess: async (_, {projectId}) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

export type EditProjectMetadataArgs = {
  projectId: string
  edit: Record<string, unknown>
  waitForProcessing?: boolean
}

/**
 * Hook for editing project metadata.
 */
export function useEditProjectMetadata() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      projectId,
      edit,
      waitForProcessing = false,
    }: EditProjectMetadataArgs) => {
      return api.post(
        `uploads/${projectId}/edit?wait_for_processing=${waitForProcessing}`,
        edit,
        undefined,
      )
    },
    onSuccess: async (_, {projectId}) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

export type EditProjectIncludedEntriesArgs = {
  projectId: string
  edit: {query: Record<string, unknown>}
}

export function useEditProjectIncludedEntries() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({projectId, edit}: EditProjectMetadataArgs) => {
      return api.post(`uploads/${projectId}/included-entries`, edit, undefined)
    },
    onSuccess: async (_, {projectId}) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

export function useDeleteProject() {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showSnackbar} = useSnackbar()
  const pruneLocalProject = usePruneLocalItem(
    'projects.pinned',
    'projects.recent',
  )

  return useMutation({
    mutationFn: async (props: {projectId: string}) => {
      await api.delete(`uploads/${props.projectId}?wait_for_processing=false`)

      let active = true
      const startTime = Date.now()
      while (active) {
        if (Date.now() - startTime > 30000) {
          throw new Error('Deletion timed out.')
        }
        try {
          const response = await api.get(`uploads/${props.projectId}`)
          const resData = (
            response as {
              data: {process_status?: string; last_status_message?: string}
            }
          ).data
          if (
            resData.process_status === 'FAILURE' ||
            resData.process_status === 'FAILED'
          ) {
            throw new Error(
              resData.last_status_message || 'Deletion failed on backend.',
            )
          }
        } catch (err) {
          const errData = err as {message?: string; status?: number}
          const msg = errData?.message
          const status = errData?.status
          if (
            msg === 'The specified upload_id was not found.' ||
            status === 404
          ) {
            active = false
            break
          }
          throw err
        }
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }
    },
    onSuccess: (_, variables) => {
      pruneLocalProject(variables.projectId)
      queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(variables.projectId),
      })
      queryClient.invalidateQueries({queryKey: queryKeys.projects.all})
    },
    onError: (error, {projectId}) => {
      let errorMessage = `Failed to delete project with id '${projectId}'`
      if (error.message) {
        errorMessage += `. ${error.message}`
      }
      showSnackbar(errorMessage, {variant: 'error', duration: 0})
    },
  })
}

export type ArchiveEditParams = {
  path: string
  new_value?: unknown
  action?: 'upsert' | 'remove'
}

type ArchiveEditOptions = {
  onSaveConfirmed?: () => void
}

/**
 * Hook for editing archive data.
 */
export function useArchiveEdit(
  entryId: string,
  options: ArchiveEditOptions = {},
) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (changes: ArchiveEditParams[]) => {
      return api.post(`entries/${entryId}/edit`, {changes})
    },
    onSuccess: async () => {
      options.onSaveConfirmed?.()
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.archive.entry(entryId),
        }),
        queryClient.invalidateQueries({queryKey: queryKeys.entry(entryId)}),
      ])
    },
  })
}

type StartAction = {
  actionId: string
  payload: Record<string, unknown>
}

/**
 * Hook for submitting actions.
 */
export function useActionSubmit() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation<{action_instance_id: string}, Error, StartAction>({
    mutationFn: async ({actionId, payload}) => {
      const url = `actions/${encodeURIComponent(actionId)}/start`
      return api.post(url, payload) as unknown as Promise<{
        action_instance_id: string
      }>
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: queryKeys.actions.all})
    },
  })
}

type SubmitUserInput = {
  actionInstanceId: string
  signalName: string
  payload: Record<string, unknown>
}

export type ActionAssetUploadPurpose = 'action_start' | 'action_signal'

export type ActionAssetUploadParams = {
  file: File
  purpose: ActionAssetUploadPurpose
  actionId?: string
  actionInstanceId?: string
  signalFnName?: string
  expectedMediaType?: string
  expectedSha256?: string
}

export function buildActionAssetUploadFormData(
  params: ActionAssetUploadParams,
) {
  const formData = new FormData()
  formData.append('file', params.file)
  formData.append('purpose', params.purpose)
  if (params.actionId) formData.append('action_id', params.actionId)
  if (params.actionInstanceId) {
    formData.append('action_instance_id', params.actionInstanceId)
  }
  if (params.signalFnName)
    formData.append('signal_fn_name', params.signalFnName)
  if (params.expectedMediaType) {
    formData.append('expected_media_type', params.expectedMediaType)
  }
  if (params.expectedSha256) {
    formData.append('expected_sha256', params.expectedSha256)
  }
  return formData
}

/**
 * Hook for submitting user input to a running action.
 */
export function useActionUserInput() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation<{status: string}, Error, SubmitUserInput>({
    mutationFn: async ({actionInstanceId, signalName, payload}) => {
      const url = `actions/${encodeURIComponent(actionInstanceId)}/signal-input`
      return api.post(url, {
        signal_fn_name: signalName,
        data: payload,
      }) as unknown as Promise<{status: string}>
    },
    onSuccess: (_, {actionInstanceId}) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.actionInstance(actionInstanceId),
      })
      queryClient.invalidateQueries({queryKey: queryKeys.actions.all})
    },
  })
}

export function useActionAssetUpload() {
  const api = useApi()

  return useMutation<ActionAssetRef, Error, ActionAssetUploadParams>({
    mutationFn: async (params) => {
      const body = buildActionAssetUploadFormData(params)
      return api.post('actions/assets/upload', body) as Promise<ActionAssetRef>
    },
  })
}
/**
 * Hook for stopping actions.
 */
export function useStopAction() {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: async (instanceId) => {
      const url = `actions/${instanceId}/stop`
      api.post(url)
    },
    onSuccess: (_, instanceId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.actionInstance(instanceId),
      })
      queryClient.invalidateQueries({queryKey: queryKeys.actions.all})
    },
  })
}

type DeleteFileArgs = {
  filePath: string
  triggerProcessing?: boolean
}

export function useDeleteFile(projectId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({filePath, triggerProcessing = true}: DeleteFileArgs) => {
      const query = triggerProcessing ? '' : '?trigger_processing=false'
      return api.delete(`uploads/${projectId}/${filePath}${query}`)
    },
    onSuccess: () => {
      invalidateUploadSchemaState(queryClient, projectId)
      queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
  })
}

/**
 * Hook for creating a new folder in a project.
 * @param projectId The ID of the project.
 * @return The mutation object.
 * mutationFn parameters:
 * - targetPath: The path where the folder should be created. If empty string, the folder will be created in the root.
 * - folderName: The name of the new folder.
 */
export function useCreateNewFolder(projectId: string) {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showError} = useSnackbar()

  return useMutation({
    mutationFn: async ({
      targetPath,
      folderName,
      ignoreIfExists,
      triggerProcessing = true,
    }: {
      targetPath: string
      folderName: string
      ignoreIfExists?: boolean
      triggerProcessing?: boolean
      skipInvalidation?: boolean
    }) => {
      let fullPath = targetPath
      if (fullPath.startsWith('raw/')) {
        fullPath = fullPath.slice(4)
      }
      if (fullPath !== '' && !fullPath.endsWith('/')) {
        fullPath += '/'
      }
      fullPath += encodeURI(folderName.trim())
      const query = triggerProcessing ? '' : '?trigger_processing=false'

      try {
        return await api.post(
          `uploads/${projectId}/raw-create-dir/${fullPath}${query}`,
        )
      } catch (error) {
        if (
          ignoreIfExists &&
          error instanceof ApiError &&
          error.statusCode === 400 &&
          error.message.includes('already exists')
        ) {
          return
        }
        throw error
      }
    },
    onSuccess: (_, variables) => {
      if (variables?.skipInvalidation) return

      queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(projectId),
      })
    },
    onError: showError,
  })
}
export function useRenameFileOrFolder(projectId: string) {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showSnackbar, showError} = useSnackbar()

  return useMutation({
    mutationFn: async ({
      path,
      oldName,
      newName,
      triggerProcessing = true,
      isFolder = false,
      afterSuccess,
    }: {
      path: string
      oldName: string
      newName: string
      triggerProcessing?: boolean
      isFolder?: boolean
      afterSuccess: () => void
    }) => {
      const parentFolder = path?.includes('/')
        ? path?.replace(`/${oldName}`, '')
        : ''
      try {
        await api?.put(
          `/uploads/${projectId}/raw/${parentFolder}`,
          undefined,
          undefined,
          {
            copy_or_move: 'move',
            file_name: newName,
            copy_or_move_source_path: path,
            trigger_processing: triggerProcessing,
          },
        )
        invalidateUploadSchemaState(queryClient, projectId)
        queryClient.invalidateQueries({
          queryKey: queryKeys.project.detail(projectId),
        })
        showSnackbar(`${isFolder ? 'Folder' : 'File'} renamed successfully`, {
          variant: 'success',
        })
        afterSuccess()
      } catch (error) {
        showError(error)
      }
    },
  })
}
export type CopyMoveMode = 'move' | 'copy'

export function useCopyOrMoveFileOrFolder(projectId: string) {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showSnackbar, showError} = useSnackbar()

  return useMutation({
    mutationFn: async ({
      mode,
      path,
      targetPath,
      newName,
      triggerProcessing = true,
      isFolder = false,
      afterSuccess,
    }: {
      mode: CopyMoveMode
      path: string
      targetPath: string
      newName?: string
      triggerProcessing?: boolean
      isFolder?: boolean
      afterSuccess: () => void
    }) => {
      try {
        await api?.put(
          `/uploads/${encodeURIComponent(projectId)}/raw/${encodeURIPath(targetPath === '/' ? '' : targetPath)}`,
          undefined,
          undefined,
          {
            copy_or_move: mode,
            copy_or_move_source_path: path,
            file_name: newName ?? (path.split('/').pop() as string),
            trigger_processing: triggerProcessing,
          },
        )
        invalidateUploadSchemaState(queryClient, projectId)
        queryClient.invalidateQueries({
          queryKey: queryKeys.project.detail(projectId),
        })
        const entityLabel = isFolder ? 'Folder' : 'File'
        showSnackbar(
          mode === 'copy'
            ? `${entityLabel} copied successfully`
            : `${entityLabel} moved successfully`,
          {variant: 'success'},
        )
        afterSuccess()
      } catch (error) {
        showError(error)
      }
    },
  })
}

type CreateProjectParams = {
  projectName?: string
  description?: string
  coauthors?: string[]
  reviewers?: string[]
  coauthorGroups?: string[]
  reviewerGroups?: string[]
  /**
   * Optional files to add to the new project. When provided, they are sent
   * along with the create request so the project and its files are created in
   * a single POST /uploads call.
   */
  files?: FileList | File[]
  onUploadProgress?: (progressEvent: UploadProgressEvent) => void
}

/**
 * Hook for creating a new project. Optionally accepts files that are uploaded
 * together with the create request, avoiding a separate upload call.
 */
export function useCreateProject() {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showError} = useSnackbar()

  return useMutation({
    mutationFn: async (params: CreateProjectParams | undefined) => {
      const files = params?.files ? Array.from(params.files) : []
      const projectName = params?.projectName?.trim()
      const uploadUrl = projectName
        ? `uploads?upload_name=${encodeURIComponent(projectName)}`
        : 'uploads'
      let project: ProjectResponse
      if (files.length === 0) {
        project = (await api.post(uploadUrl)) as ProjectResponse
      } else {
        const formData = new FormData()
        files.forEach((file) => {
          if (getRelativePath(file).includes('/'))
            throw Error('Uploading directories is not allowed.')
          formData.append('file', file)
        })

        project = (await api.post(uploadUrl, formData, {
          onUploadProgress: params?.onUploadProgress,
        })) as ProjectResponse
      }

      return project
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['projects']})
    },
    onError: (error) => {
      // Callers show a dedicated modal for this error instead of a snackbar.
      if (!isUploadLimitExceededError(error)) showError(error)
    },
  })
}

export function useCreateExampleProject(exampleUploadId: string) {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showError} = useSnackbar()

  return useMutation({
    mutationFn: async () => {
      const response = (await api.post(
        `/uploads?example_upload_id=${exampleUploadId}`,
      )) as UploadProcData
      queryClient.invalidateQueries({
        queryKey: queryKeys.project.detail(response.upload_id as string),
      })
      return response
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: queryKeys.projects.all})
    },
    onError: (error) => {
      // Callers show a dedicated modal for this error instead of a snackbar.
      if (!isUploadLimitExceededError(error)) showError(error)
    },
  })
}

export function useRotatePersonalAccessToken() {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showError} = useSnackbar()

  return useMutation({
    mutationFn: async (patId: string) => {
      return (await api.post(
        `auth/pats/${patId}/rotate`,
      )) as PersonalAccessTokenMutationResponse
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.personalAccessTokens.all,
      })
    },
    onError: (error) => {
      showError(error)
    },
  })
}

export function useRevokePersonalAccessToken() {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showSnackbar, showError} = useSnackbar()

  return useMutation({
    mutationFn: async (patId: string) => {
      await api.delete(`auth/pats/${patId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.personalAccessTokens.all,
      })
      showSnackbar('Token revoked', {variant: 'success'})
    },
    onError: (error) => {
      showError(error)
    },
  })
}

export function useCreatePersonalAccessToken() {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showError} = useSnackbar()

  return useMutation({
    mutationFn: async (payload: PersonalAccessTokenCreateRequest) => {
      return (await api.post(
        'auth/pats',
        payload as unknown as RequestBody,
      )) as PersonalAccessTokenMutationResponse
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.personalAccessTokens.all,
      })
    },
    onError: (error) => {
      showError(error)
    },
  })
}
