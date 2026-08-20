import {ApiError} from '../../api/ApiProvider'

/**
 * Turns an error from loading a raw file into a message that says what went
 * wrong. Raw files are requested as blobs, so the api layer cannot read an
 * error detail out of the response body and falls back to a bare status code,
 * which on its own tells the user nothing.
 */
export function getFileErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.statusCode === 404) {
      return 'This file does not exist. It may have been moved, renamed or deleted.'
    }
    if (error.statusCode === 401 || error.statusCode === 403) {
      return 'You do not have access to this file.'
    }
    if (error.statusCode >= 500) {
      return 'The server could not deliver this file. Please try again later.'
    }
    return `This file could not be loaded (status ${error.statusCode}).`
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'This file could not be loaded.'
}
