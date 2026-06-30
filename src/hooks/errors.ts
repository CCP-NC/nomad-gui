export class DoesNotExist extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'DoesNotExist'
  }
}

export class NotAuthorized extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'NotAuthorized'
  }
}

export class ApiError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'CannotReachApi'
  }
}

export class ApiRequestError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'BadRequest'
  }
}

export interface CustomError extends Error {
  status?: number
}

export const handleApiError = (
  e: unknown,
  onError: (helperText: string | undefined) => void,
) => {
  let error: CustomError | null
  if (
    e instanceof Error &&
    (e.message === 'Failed to fetch' || e.message === 'Network Error')
  ) {
    error = new ApiError(e.message)
    error.status = 400
  } else if (e && typeof e === 'object' && 'response' in e) {
    const response = (
      e as {
        response: {
          data?: {message?: string; description?: string; detail?: string}
          status: number
          statusText?: string
        }
      }
    ).response
    const body = response?.data
    const message =
      (body && (body.message || body.description)) ||
      body?.detail ||
      response?.statusText ||
      'Unknown error'
    const errorMessage = `${message} (${response.status})`
    if (response.status === 404) {
      error = new DoesNotExist(errorMessage)
    } else if (response.status === 401) {
      error = new NotAuthorized(errorMessage)
    } else if (response.status === 400) {
      error = new ApiRequestError(errorMessage)
    } else if (response.status === 502) {
      error = new ApiError(errorMessage)
    } else {
      error = new Error(errorMessage)
    }
    error.status = response.status
  } else {
    const errorMessage = String(e)
    error = new Error(errorMessage)
  }
  onError(error.message)
  throw error
}
