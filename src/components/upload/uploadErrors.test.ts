import {describe, expect, it} from 'vitest'

import {ApiError} from '../../api/ApiProvider'
import {
  isOverwriteConflictError,
  isUploadLimitExceededError,
  overwriteConflictErrorMessage,
  uploadLimitExceededErrorMessage,
} from './uploadErrors'

describe('isUploadLimitExceededError', () => {
  it('returns true for the backend upload limit error', () => {
    const error = new ApiError(uploadLimitExceededErrorMessage, 400)
    expect(isUploadLimitExceededError(error)).toBe(true)
  })

  it('returns false for a differently worded 400 error', () => {
    const error = new ApiError('Some other bad request.', 400)
    expect(isUploadLimitExceededError(error)).toBe(false)
  })

  it('returns false when the status code does not match', () => {
    const error = new ApiError(uploadLimitExceededErrorMessage, 500)
    expect(isUploadLimitExceededError(error)).toBe(false)
  })

  it('returns false for non-ApiError values', () => {
    expect(
      isUploadLimitExceededError(new Error(uploadLimitExceededErrorMessage)),
    ).toBe(false)
    expect(isUploadLimitExceededError(undefined)).toBe(false)
  })
})

describe('isOverwriteConflictError', () => {
  it('still detects the overwrite conflict error', () => {
    const error = new ApiError(overwriteConflictErrorMessage, 400)
    expect(isOverwriteConflictError(error)).toBe(true)
  })
})
