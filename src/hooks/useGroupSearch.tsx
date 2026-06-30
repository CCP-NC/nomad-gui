import {useCallback, useContext, useState} from 'react'

import {ApiContext} from '../api/ApiContext'
import {RestUserGroup} from '../models/groupTypes'
import {RestGroupsResponse} from '../utils/types'
import {handleApiError} from './errors'
import useDebounce from './useDebounce'

export const useGroupSearch = (
  submitOnTypingDelay: number,
  onError?: (helperText: string | undefined) => void,
) => {
  const api = useContext(ApiContext)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<RestUserGroup[]>([])
  const [searching, setSearching] = useState(false)

  const fetchGroupsByNamePrefix = useCallback(
    async (prefix: string): Promise<RestUserGroup[]> => {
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
    }): Promise<RestUserGroup[]> => {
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
    async (value: string): Promise<RestUserGroup[]> => {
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
