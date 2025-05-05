import {Autocomplete, Box, TextField} from '@mui/material'
import {debounce} from 'lodash'
import {useCallback, useMemo, useState} from 'react'

import useApi from '../../hooks/useApi'
import {Members, UserResponse} from '../../models/graphResponseModels'
import {RestUser, RestUsers, RestUsersResponse} from '../../utils/types'

// TODO make query and pagination optional in GroupRequestOptions

interface AddGroupMemberProps {
  membersData: Members
  setMembersData: (newMembers: Members) => void
  editable?: boolean
}

export function AddGroupMember({
  membersData,
  setMembersData,
  editable = false,
}: AddGroupMemberProps) {
  const api = useApi()
  const [suggestions, setSuggestions] = useState<Members>([])
  const [query, setQuery] = useState('')
  const [selectedSuggestion, setSelectedSuggestion] =
    useState<UserResponse | null>(null)
  const [suggestionsAreLoading, setSuggestionsAreLoading] = useState(false)

  const fetchUsersByNamePrefix = useCallback(
    async (prefix: string): Promise<RestUsers> => {
      if (!api) {
        throw new Error('API is not available')
      }

      const response = await api.get(`users?prefix=${prefix}`)
      const lowerPrefix = prefix.toLowerCase()
      const users = (response as RestUsersResponse).data
      const withQueryInName = users.filter(
        (user) => user.name.toLowerCase().indexOf(lowerPrefix) !== -1,
      )
      withQueryInName.sort((a: RestUser, b: RestUser) => {
        const aValue = a.name.toLowerCase()
        const bValue = b.name.toLowerCase()
        if (aValue.startsWith(lowerPrefix)) {
          return -1
        } else if (bValue.startsWith(lowerPrefix)) {
          return 1
        } else {
          return 0
        }
      })
      return withQueryInName.slice(0, 5)
    },
    [api],
  )

  const handleInputChange = useCallback(
    async (event: React.SyntheticEvent<Element, Event>, newValue: string) => {
      const newQuery = newValue.toLowerCase()
      const oldQuery = query

      if (
        oldQuery !== '' &&
        newQuery.startsWith(oldQuery) &&
        suggestions.length === 0
      ) {
        setQuery(newQuery)
        return
      }

      try {
        setSuggestionsAreLoading(true)
        const users = await fetchUsersByNamePrefix(newQuery)
        const newSuggestions = users.map(
          (user: RestUser) => user as UserResponse,
        )
        const filteredSuggestions = newSuggestions.filter(
          (suggestion) =>
            !membersData.some(
              (member) => member.user_id === suggestion.user_id,
            ),
        )
        setSuggestions(filteredSuggestions)
      } catch (err) {
        setSuggestions([])
        throw err
      } finally {
        setSuggestionsAreLoading(false)
      }

      setQuery(newQuery)
    },
    [fetchUsersByNamePrefix, membersData, query, suggestions.length],
  )

  const debouncedHandleInputChange = useMemo(
    () => debounce(handleInputChange, 700),
    [handleInputChange],
  )

  const handleSearchSelectionChange = useCallback(
    (_event: React.SyntheticEvent, newValue: UserResponse | null) => {
      if (
        newValue &&
        membersData.some((members) => members.user_id === newValue?.user_id)
      ) {
        setSelectedSuggestion(null)
        return
      }

      setMembersData([...membersData, newValue as UserResponse])
      setSuggestions([])
    },
    [membersData, setMembersData, setSuggestions],
  )

  return (
    <Box sx={{display: 'flex', gap: 1, mb: 1}}>
      <Autocomplete
        fullWidth
        options={suggestions}
        getOptionLabel={(option: UserResponse) =>
          option.affiliation
            ? `${option.name} (${option.affiliation})`
            : option.name || ''
        }
        noOptionsText={
          query.trim() === '' ? 'Start typing to search' : 'No suggestions'
        }
        onInputChange={debouncedHandleInputChange}
        onChange={handleSearchSelectionChange}
        value={selectedSuggestion}
        blurOnSelect={true}
        loading={suggestionsAreLoading}
        disabled={!editable}
        renderInput={(params) => (
          <TextField
            {...params}
            label={`Add members to the group by searching their name`}
            placeholder={"User's name"}
            disabled={!editable}
          />
        )}
      />
    </Box>
  )
}
