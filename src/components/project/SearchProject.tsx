import {Autocomplete, TextField} from '@mui/material'
import {useCallback, useMemo, useState} from 'react'

import {useProjectSearch} from '../../hooks/useProjectSearch'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

interface SearchProjectProps {
  selectedProject: ProjectResponse | null
  onProjectSelected: (newProject: ProjectResponse) => void
  filter: ProjectResponse[]
  label: string
  placeholder: string
}

export default function SearchProject({
  selectedProject,
  onProjectSelected,
  filter: excludedProjects = [],
  label,
  placeholder,
}: SearchProjectProps) {
  const [query, setQuery] = useState('')

  const {
    suggestions,
    searching: suggestionsAreLoading,
    setQuery: setSearchTerm,
  } = useProjectSearch(700)

  const filteredSuggestions = useMemo(() => {
    return suggestions.filter(
      (s) => !excludedProjects.some((e) => e.upload_id === s.upload_id),
    )
  }, [suggestions, excludedProjects])

  const handleInputChange = useCallback(
    (_event: React.SyntheticEvent, newValue: string) => {
      const newQuery = newValue
      setQuery(newQuery)
      setSearchTerm(newQuery)
    },
    [setSearchTerm],
  )

  const handleSearchSelectionChange = useCallback(
    (_event: React.SyntheticEvent, newValue: ProjectResponse | null) => {
      if (
        newValue &&
        !excludedProjects.some((sub) => sub.upload_id === newValue.upload_id)
      ) {
        onProjectSelected(newValue)
      }
    },
    [excludedProjects, onProjectSelected],
  )

  return (
    <Autocomplete
      fullWidth
      options={filteredSuggestions}
      getOptionLabel={(option: ProjectResponse) => {
        const projectId = option.upload_id ?? '(no id)'
        if (option.upload_name) return `${projectId} ("${option.upload_name}")`
        return projectId
      }}
      noOptionsText={
        query.trim() === '' ? 'Start typing to search' : 'No suggestions'
      }
      onInputChange={handleInputChange}
      onChange={handleSearchSelectionChange}
      value={selectedProject}
      blurOnSelect={true}
      loading={suggestionsAreLoading}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          autoFocus
        />
      )}
    />
  )
}
