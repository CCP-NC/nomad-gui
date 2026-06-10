import {useCallback, useContext, useState} from 'react'

import {ApiContext} from '../api/ApiContext'
import {RestUsers, RestUsersResponse} from '../utils/types'
import useDebounce from './useDebounce'

class DoesNotExist extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'DoesNotExist'
  }
}

class NotAuthorized extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'NotAuthorized'
  }
}

class ApiError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'CannotReachApi'
  }
}

class ApiRequestError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'BadRequest'
  }
}

interface CustomError extends Error {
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

export const useUserSearch = (
  submitOnTypingDelay: number,
  onError?: (helperText: string | undefined) => void,
) => {
  const api = useContext(ApiContext)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<RestUsers>([])
  const [searching, setSearching] = useState(false)

  const fetchUsersByNamePrefix = useCallback(
    async (prefix: string): Promise<RestUsers> => {
      if (!api) {
        onError?.('API context not available')
        return []
      }
      try {
        const response = await api.users(
          `users?prefix=${encodeURIComponent(prefix)}`,
          {noLoading: true},
        )
        return (response as RestUsersResponse).data
      } catch (e) {
        handleApiError(e, onError || (() => {}))
        return []
      }
    },
    [api, onError],
  )

  const getUsers = useCallback(
    async (query: {user_id?: string; email?: string}): Promise<RestUsers> => {
      if (!api) {
        onError?.('API context not available')
        return []
      }
      try {
        const path = query.user_id
          ? `users?user_id=${encodeURIComponent(query.user_id)}`
          : query.email
            ? `users?email=${encodeURIComponent(query.email)}`
            : 'users'
        const response = await api.users(path, {noLoading: true})
        return (response as RestUsersResponse).data
      } catch (e) {
        handleApiError(e, onError || (() => {}))
        return []
      }
    },
    [api, onError],
  )

  const searchUsers = useCallback(
    async (value: string): Promise<RestUsers> => {
      const prefix = value.toLowerCase().trim()
      if (!prefix) {
        setSuggestions([])
        setSearching(false)
        return []
      }
      setSearching(true)
      const users = await fetchUsersByNamePrefix(prefix)
      setSuggestions(users)
      setSearching(false)
      return users
    },
    [fetchUsersByNamePrefix],
  )

  useDebounce(
    () => {
      if (query) void searchUsers(query)
      else {
        setSuggestions([])
        setSearching(false)
      }
    },
    submitOnTypingDelay,
    [query, searchUsers],
  )

  return {
    query,
    setQuery,
    suggestions,
    setSuggestions,
    searching,
    fetchUsersByNamePrefix,
    getUsers,
    searchUsers,
  }
}
