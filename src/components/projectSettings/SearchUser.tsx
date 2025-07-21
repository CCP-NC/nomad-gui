import {Autocomplete, TextField} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'

import {useUserSearch} from '../../hooks/useUserSearch'
import {UserResponse} from '../../models/graphResponseModels'

interface SearchUserProps {
  selectedUser: UserResponse | null
  onUserSelected: (newUser: UserResponse) => void
  filter?: UserResponse[]
}

export function SearchUser({
  selectedUser,
  onUserSelected,
  filter = [],
}: SearchUserProps) {
  const [query, setQuery] = useState('')

  const {
    suggestions,
    searching: suggestionsAreLoading,
    setQuery: setSearchTerm,
  } = useUserSearch(700)

  const filteredSuggestions = useMemo(
    () =>
      suggestions.filter(
        (suggestion) =>
          !filter.some((user) => user.user_id === suggestion.user_id),
      ),
    [suggestions, filter],
  )

  const handleInputChange = useCallback(
    (_event: React.SyntheticEvent, newValue: string) => {
      const newQuery = newValue.toLowerCase()
      setQuery(newQuery)
      setSearchTerm(newQuery)
    },
    [setSearchTerm],
  )

  const handleSearchSelectionChange = useCallback(
    (_event: React.SyntheticEvent, newValue: UserResponse | null) => {
      if (
        newValue &&
        !filter.some((user) => user.user_id === newValue.user_id)
      ) {
        onUserSelected(newValue)
      }
    },
    [filter, onUserSelected],
  )

  return (
    <Autocomplete
      fullWidth
      options={filteredSuggestions}
      getOptionLabel={(option: UserResponse) =>
        `${option.name} (${option.affiliation})` || ''
      }
      noOptionsText={
        query.trim() === '' ? 'Start typing to search' : 'No suggestions'
      }
      onInputChange={handleInputChange}
      onChange={handleSearchSelectionChange}
      value={selectedUser}
      blurOnSelect={true}
      loading={suggestionsAreLoading}
      renderInput={(params) => (
        <TextField
          {...params}
          label='Search users by username'
          placeholder='Username'
          autoFocus
        />
      )}
    />
  )
}
