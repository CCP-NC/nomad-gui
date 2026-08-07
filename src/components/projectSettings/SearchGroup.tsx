import {Autocomplete, TextField} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'

import {useGroupSearch} from '../../hooks/useGroupSearch'
import {RestUserGroup} from '../../models/groupTypes'

interface SearchGroupProps {
  selectedGroup: RestUserGroup | null
  onGroupSelected: (newGroup: RestUserGroup) => void
  filter: RestUserGroup[]
  autoFocus?: boolean
}

export function SearchGroup({
  selectedGroup,
  onGroupSelected,
  filter = [],
  autoFocus = true,
}: SearchGroupProps) {
  const [query, setQuery] = useState('')

  const {
    suggestions,
    searching: suggestionsAreLoading,
    setQuery: setSearchTerm,
  } = useGroupSearch(700)

  const filteredSuggestions = useMemo(
    () =>
      suggestions.filter(
        (suggestion) =>
          !filter.some((group) => group.group_id === suggestion.group_id),
      ),
    [suggestions, filter],
  )

  const handleInputChange = useCallback(
    (_event: React.SyntheticEvent<Element, Event>, newValue: string) => {
      const newQuery = newValue.toLowerCase()
      setQuery(newQuery)
      setSearchTerm(newQuery)
    },
    [setSearchTerm],
  )

  const handleSearchSelectionChange = useCallback(
    (_event: React.SyntheticEvent, newValue: RestUserGroup | null) => {
      if (
        newValue &&
        !filter.some((group) => group.group_id === newValue.group_id)
      ) {
        onGroupSelected(newValue)
      }
    },
    [filter, onGroupSelected],
  )

  return (
    <Autocomplete
      fullWidth
      options={filteredSuggestions}
      getOptionLabel={(option: RestUserGroup) => option.group_name || ''}
      noOptionsText={
        query.trim() === '' ? 'Start typing to search' : 'No suggestions'
      }
      onInputChange={handleInputChange}
      onChange={handleSearchSelectionChange}
      value={selectedGroup}
      blurOnSelect={true}
      loading={suggestionsAreLoading}
      renderInput={(params) => (
        <TextField
          {...params}
          label='Search groups by name'
          placeholder="Group's name"
          autoFocus={autoFocus}
        />
      )}
    />
  )
}
