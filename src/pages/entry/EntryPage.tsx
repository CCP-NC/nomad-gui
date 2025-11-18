import {Divider} from '@mui/material'
import {useCallback, useEffect, useState} from 'react'

import {getRequired} from '../../components/editor/utils'
import Nav from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import useApi from '../../hooks/useApi'
import {getMatchingLayouts, useLayouts} from '../../hooks/useLayout'
import {
  DatasetResponse,
  EntryMetadataResponse,
} from '../../models/graphResponseModels'
import DatasetsNavAbout from '../dataset/DatasetsNavAbout'
import EntryArchiveNav2 from '../entry/EntryArchiveNav2'
import {EntryContextProps, entryContext} from '../entry/EntryContext'
import ProjectAccessNavAbout from '../project/ProjectAccessNavAbout'
import ProjectNavAbout from '../project/ProjectNavAbout'
import {EntryNavAbout} from './EntryNavAbout'
import EntryProcessingNavAbout from './EntryProcessingNavAbout'
import entryRoute from './entryRoute'

export default function EntryPage() {
  const api = useApi()
  const {url, params, fullMatch, index: i} = useRoute()
  const nextPath = fullMatch[i + 1]?.path
  const tab =
    nextPath === ''
      ? 'overview'
      : nextPath.startsWith('archive')
        ? 'archive'
        : nextPath
  const {preview} = useSearch(entryRoute)
  const {pageVariant, isPage} = useSelect()
  const layouts = useLayouts()
  const [entryContextData, setEntryContextData] = useState<EntryContextProps>()

  // For setting the layout value
  const setLayout = useCallback((id: string) => {
    setEntryContextData((old) => {
      if (!old) return old
      const newLayout = old.matchingLayouts.find((layout) => layout.id === id)
      if (!newLayout) return old
      return {
        ...old,
        layout: newLayout,
      }
    })
  }, [])

  // Make the ES call that fetches pretty much everything for this entry, only
  // excluding a few large things that we know are not needed. We need to first
  // fetch the ES index data to to be able to load the correct layout.
  useEffect(() => {
    if (!api) return
    const required = getRequired()
    async function fetchEntry() {
      if (!api) return
      const {data} = (await api.get(
        `entries/${params.entryId}?${required.exclude.map((name) => `exclude=${name}`).join('&')}`,
      )) as {data: EntryMetadataResponse}
      const matchingLayouts = getMatchingLayouts(layouts, data)
      setEntryContextData({
        index: data,
        layout: matchingLayouts[0],
        matchingLayouts: matchingLayouts,
        setLayout,
        layouts: layouts,
        preview: preview as boolean,
      })
    }
    fetchEntry()
  }, [api, params.entryId, layouts, setLayout, preview])

  // The page is only rendered once we have the entry context data. As this is a fast
  // operation, we don't need loading screens etc.
  if (!entryContextData) return null
  const index = entryContextData.index

  return (
    <Page
      variant={pageVariant}
      maxWidth='1400px'
      navigation={
        <Nav>
          <NavItem container expandable expanded sx={{mx: 1}}>
            {isPage && (
              <NavItem
                label='overview'
                selected={tab === 'overview'}
                highlighted={tab === 'overview'}
                component={Link}
                to={url({path: ''})}
              />
            )}
            <EntryArchiveNav2
              label='archive'
              expanded={tab !== 'archive' ? false : undefined}
              selected={tab === 'archive'}
            />
            <NavItem
              label='logs'
              selected={tab === 'logs'}
              highlighted={tab === 'logs'}
              component={Link}
              to={url({path: 'logs'})}
            />
          </NavItem>
          <Divider />
          <EntryNavAbout entry={index} />
          <Divider />
          <EntryProcessingNavAbout entry={index} />
          <Divider />
          <ProjectAccessNavAbout
            project={{
              published: index.published as boolean,
              with_embargo: index.with_embargo as boolean,
            }}
          />
          <Divider />
          <ProjectNavAbout
            project={{
              upload_id: index.upload_id as string,
              upload_name: index.upload_name as string,
              upload_create_time: index.upload_create_time as string,
              process_status: index.process_status as string,
            }}
          />
          {(index.datasets as DatasetResponse[])?.length ? (
            <>
              <Divider />
              <DatasetsNavAbout
                datasets={index.datasets as DatasetResponse[]}
              />
            </>
          ) : null}
        </Nav>
      }
    >
      <entryContext.Provider value={entryContextData}>
        <Outlet />
      </entryContext.Provider>
    </Page>
  )
}
