import {useCallback, useContext, useState} from 'react'
import {useDebounce} from 'react-use'

import {GroupResponse} from '../models/graphResponseModels'
import {RestGroupsResponse} from '../utils/types'
import {ApiContext} from './ApiContext'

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

const handleApiError = (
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

export const useGroupSearch = (
  submitOnTypingDelay: number,
  onError?: (helperText: string | undefined) => void,
) => {
  const api = useContext(ApiContext)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<GroupResponse[]>([])
  const [searching, setSearching] = useState(false)

  const fetchGroupsByNamePrefix = useCallback(
    async (prefix: string): Promise<GroupResponse[]> => {
      if (!api) {
        onError?.('API context not available')
        return []
      }
      try {
        const response = await api.groups(
          `groups?search_terms=${encodeURIComponent(prefix)}`,
          {noLoading: true},
        )
        return (response as RestGroupsResponse).data
      } catch (e) {
        handleApiError(e, onError || (() => {}))
        return []
      }
    },
    [api, onError],
  )

  const getGroups = useCallback(
    async (query: {
      group_id?: string
      user_id?: string
    }): Promise<GroupResponse[]> => {
      if (!api) {
        onError?.('API context not available')
        return []
      }
      try {
        const path = query.group_id
          ? `groups?group_id=${encodeURIComponent(query.group_id)}`
          : query.user_id
            ? `groups?user_id=${encodeURIComponent(query.user_id)}`
            : 'groups'
        const response = await api.groups(path, {noLoading: true})
        return (response as RestGroupsResponse).data
      } catch (e) {
        handleApiError(e, onError || (() => {}))
        return []
      }
    },
    [api, onError],
  )

  const searchGroups = useCallback(
    async (value: string): Promise<GroupResponse[]> => {
      const prefix = value.toLowerCase().trim()
      if (!prefix) {
        setSuggestions([])
        setSearching(false)
        return []
      }
      setSearching(true)
      const groups = await fetchGroupsByNamePrefix(prefix)
      setSuggestions(groups)
      setSearching(false)
      return groups
    },
    [fetchGroupsByNamePrefix],
  )

  useDebounce(
    () => {
      if (query) void searchGroups(query)
      else {
        setSuggestions([])
        setSearching(false)
      }
    },
    submitOnTypingDelay,
    [query, searchGroups],
  )

  return {
    query,
    setQuery,
    suggestions,
    setSuggestions,
    searching,
    fetchGroupsByNamePrefix,
    getGroups,
    searchGroups,
  }
}
