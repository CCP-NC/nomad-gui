import {Box, useMediaQuery, useTheme} from '@mui/material'
import {useEffect, useMemo, useRef, useState} from 'react'

import ErrorMessage from '../../components/app/ErrorMessage'
import Section from '../../components/archive/Section'
import useArchive from '../../components/archive/useArchive'
import {parseSectionPath} from '../../components/archive/utils'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import useSelect from '../../components/navigation/useSelect'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import {navigationWidth} from '../../constants'
import useApi from '../../hooks/useApi'
import useViewWriteAbilities from '../../hooks/useViewWriteAbilities'
import {GraphRequest, MSectionRequest} from '../../models/graphRequestModels'
import {EntryResponse, MSectionResponse} from '../../models/graphResponseModels'
import {assert} from '../../utils/utils'
import entryRoute from './entryRoute'

const nonEditableSections = ['results', 'metadata']

function PreviewSideBar() {
  const theme = useTheme()
  const large = useMediaQuery(theme.breakpoints.up('xl'))
  return <Box sx={{width: large ? `${navigationWidth}px` : 0, minWidth: 0}} />
}

export default function EntrySection() {
  const {path, fullMatch} = useRoute()
  const api = useApi()
  const archive = useArchive()
  const {canWrite} = useViewWriteAbilities()
  const {isPage} = useSelect()
  const {preview} = useSearch(entryRoute)
  const setLoading = useState<boolean>(true)[1]
  const [error, setError] = useState<Error>()

  // Get the entryId and the sectionPath from the route
  const {sectionPath, entryId} = useMemo(() => {
    const archiveIndex = fullMatch.findIndex((match) =>
      match.path.startsWith('archive'),
    )
    assert(archiveIndex !== -1, 'not an archive route')
    const archiveMatch = fullMatch[archiveIndex]
    const sectionPath = archiveMatch.path.split('/').slice(1).join('/')
    const entryId = fullMatch[archiveIndex - 1].params.entryId as string
    return {sectionPath, entryId}
  }, [fullMatch])

  // Formulate the archive request based on the path. All ancestor section will be loaded
  // with depth 1 to get their sections names for the hierarchy tree, the leaf section
  // will be loaded with depth 2 to get the data as well.
  const request = useMemo(() => {
    const request: MSectionRequest = {}
    let currentLevel: MSectionRequest = request
    const parts = parseSectionPath(path)

    for (let iPart = 0; iPart < parts.length; iPart++) {
      const part = parts[iPart]
      const isLastPart = iPart === parts.length - 1
      const iRequest: MSectionRequest = {
        m_request: {
          directive: 'plain',
          ...(isLastPart && {include_definition: 'both'}),
          depth: isLastPart ? 2 : 1,
        },
        m_def: {
          m_request: {
            directive: 'plain', // The 'plain' directive is not enough for resolving all definitions
          },
        },
      }
      currentLevel[part.name] = iRequest
      currentLevel = iRequest
    }
    return {entries: {[entryId]: request}}
  }, [entryId, path])

  // Determine whether the data is available
  const loadingRef = useRef<boolean>(true)
  loadingRef.current = !archive.hasRequestBeenMade(
    request.entries[entryId]['archive'] as MSectionRequest,
  )

  // Update the archive data
  useEffect(() => {
    async function fetchData() {
      if (!api) return
      try {
        const archiveRequest = request.entries[entryId]['archive']
        setLoading(true)
        const response = await api.graph(request as GraphRequest)
        const archiveResponse = response.entries?.[entryId] as EntryResponse
        if (archiveResponse?.m_errors?.length) {
          throw new Error(
            archiveResponse.m_errors.map((e) => e.message).join(', '),
          )
        }
        archive.startUpdate(archiveRequest as MSectionRequest)
        archive.commitUpdate(
          archiveResponse.archive as MSectionResponse,
          response,
        )
      } catch (e) {
        setError(e as Error)
        archive.abortUpdate()
      } finally {
        setLoading(false)
        loadingRef.current = false
      }
    }
    if (loadingRef.current) {
      fetchData()
    }
  }, [archive, request, entryId, api, setLoading])

  const editable =
    canWrite &&
    isPage &&
    sectionPath !== '' &&
    !nonEditableSections.find((s) => sectionPath.startsWith(s)) &&
    !preview

  return (
    <ErrorBoundary>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          gap: 2,
          width: '100%',
          height: '100%',
        }}
      >
        <Box sx={{flex: 1, overflowY: 'auto', paddingRight: 2}}>
          {error ? (
            <ErrorMessage error={error} />
          ) : loadingRef.current ? null : (
            <Section path={sectionPath} editable={editable} />
          )}
        </Box>
        <PreviewSideBar />
      </Box>
    </ErrorBoundary>
  )
}
