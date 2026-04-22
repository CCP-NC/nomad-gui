import {ApiError} from '../../api/ApiProvider'

export const overwriteConflictErrorMessage =
  'The provided path already exists and overwrite_if_exists is set to False.'

export function isOverwriteConflictError(error: unknown): boolean {
  return (
    error instanceof ApiError && error.message === overwriteConflictErrorMessage
  )
}
