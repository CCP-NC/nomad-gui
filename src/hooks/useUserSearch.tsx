import {useCallback, useContext, useState} from 'react'

import {ApiContext} from '../api/ApiContext'
import {RestUsers, RestUsersResponse} from '../utils/types'
import {handleApiError} from './errors'
import useDebounce from './useDebounce'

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
