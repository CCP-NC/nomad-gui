import {useCallback, useContext, useState} from 'react'

import {ApiContext} from '../api/ApiContext'
import {ProjectsResponse} from '../api/queries'
import {UploadResponse as ProjectResponse} from '../models/graphResponseModels'
import {handleApiError} from './errors'
import useDebounce from './useDebounce'

export const useProjectSearch = (
  submitOnTypingDelay: number,
  onError?: (helperText?: string) => void,
) => {
  const api = useContext(ApiContext)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<ProjectResponse[]>([])
  const [searching, setSearching] = useState(false)

  const fetchProjectByName = useCallback(
    async (searchTerm: string): Promise<ProjectResponse[]> => {
      if (!api) {
        onError?.('API context not available')
        return []
      }
      try {
        const response = await api.get(
          `uploads?upload_name={"value":"${encodeURIComponent(searchTerm)}","type":"fuzzy"}`,
          undefined,
          {noLoading: true},
        )
        return (response as ProjectsResponse).data
      } catch (e) {
        handleApiError(e, onError || (() => {}))
        return []
      }
    },
    [api, onError],
  )

  const fetchProjectById = useCallback(
    async (searchId: string): Promise<ProjectResponse[]> => {
      if (!api) {
        onError?.('API context not available')
        return []
      }

      try {
        const response = await api.get(
          'uploads',
          {params: {upload_id: searchId}},
          {noLoading: true},
        )
        return (response as ProjectsResponse).data
      } catch (e) {
        handleApiError(e, onError || (() => {}))
        return []
      }
    },
    [api, onError],
  )

  const searchProjects = useCallback(
    async (value: string): Promise<ProjectResponse[]> => {
      const projectId = value.trim()
      if (!projectId) {
        setSuggestions([])
        setSearching(false)
        return []
      }
      setSearching(true)
      const projects = await fetchProjectById(projectId)
      setSuggestions(projects)
      setSearching(false)
      return projects
    },
    [fetchProjectById],
  )

  useDebounce(
    () => {
      if (query) void searchProjects(query)
      else {
        setSuggestions([])
        setSearching(false)
      }
    },
    submitOnTypingDelay,
    [query, searchProjects],
  )

  return {
    query,
    setQuery,
    suggestions,
    setSuggestions,
    searching,
    fetchProjectByNamePrefix: fetchProjectByName,
    fetchProjectById,
    searchProjects,
  }
}
