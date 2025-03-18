import {Box} from '@mui/material'
import {useMemo, useState} from 'react'
import {usePrevious} from 'react-use'

import ErrorMessage from '../../components/app/ErrorMessage'
import useArchive from '../../components/archive/useArchive'
import {calculateRequestFromLayout} from '../../components/editor/utils'
import {LayoutItem} from '../../components/layout/Layout'
import {editableLayout} from '../../components/layout/useLayoutProps'
import useSelect from '../../components/navigation/useSelect'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import useViewWriteAbilities from '../../hooks/useViewWriteAbilities'
import {EntryRequest, MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section} from '../../utils/metainfo'
import {assert} from '../../utils/utils'
import UploadMetadataEditor from '../upload/UploadMetadataEditor'
import EntryDataEditor from './EntryDataEditor'
import EntryMetadataEditor from './EntryMetadataEditor'
import EntryPageTitle from './EntryPageTitle'
import EntrySection from './EntrySection'
import entryRoute, {archiveRequest, useEntryDataForRoute} from './entryRoute'
import useEntryRouteData from './useEntryRouteData'

function EntryOverviewEditor() {
  const {archive: archiveData} = useEntryRouteData()
  const {reloadCount} = useRoute()
  const [error, setError] = useState<Error | undefined>()
  const {isPage} = useSelect()
  const {canWrite} = useViewWriteAbilities()
  const {preview} = useSearch(entryRoute)

  const layout = useMemo(() => {
    const schema = (archiveData?.data as MSectionResponse)?.m_def as Section
    let layout: LayoutItem
    const layouts = schema?.m_annotations?.layout as unknown as
      | LayoutItem
      | LayoutItem[]
      | undefined
    if (Array.isArray(layouts)) {
      layout = layouts[0]
    } else if (layouts !== undefined) {
      layout = layouts
    } else {
      return undefined
    }

    return {
      type: 'subSection',
      property: 'data',
      layout,
    } satisfies LayoutItem
  }, [archiveData])

  const request = useMemo(() => {
    const request = {
      archive: {
        ...archiveRequest,
        metadata: {
          entry_name: '*',
          references: '*',
        },
      },
    }
    if (layout) {
      calculateRequestFromLayout(layout, request.archive)
    }
    return request as EntryRequest
    // Depending on the reloadCount is important to for a new request and
    // therefore a new fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, reloadCount])

  // Ideally we would call this in the onBeforeFetch callback, but
  // this will be too late because the effect is called after the render.
  // When rendering the EntryOverviewEditor and the
  // archive was loaded before, the render will think the archive
  // is already loaded and updated, even though the update has not even started.
  // While this works for now, it will be a problem if the startUpdate function
  // will cause state updates in the future as those are not allowed during
  // render.
  const requestHasChanged = request !== usePrevious(request)
  const archive = useArchive()
  if (requestHasChanged && archive.currentUpdateRequests === undefined) {
    archive.startUpdate(request.archive as MSectionRequest, true)
  }

  useEntryDataForRoute(request, setError)
  const editable = canWrite && isPage && !preview

  let content: React.ReactNode = ''
  if (error) {
    // eslint-disable-next-line no-console
    console.error(error)
    content = <ErrorMessage error={error} />
  } else {
    if (isPage) {
      if (layout) {
        content = <EntryDataEditor layout={editableLayout(layout, editable)} />
      } else {
        content = <ErrorMessage error={new Error('No layout defined')} />
      }
    }
  }

  return (
    <>
      <Box sx={{marginBottom: 2}}>
        <UploadMetadataEditor />
      </Box>
      <Box sx={{marginBottom: 4}}>
        <EntryMetadataEditor editable={editable} expandedByDefault={isPage} />
      </Box>
      {content}
    </>
  )
}

export default function EntryOverview() {
  const {archive: rootSectionData} = useEntryRouteData()
  assert(
    rootSectionData !== undefined,
    'An entry should always have a root section',
  )

  const {isPage, isSelect} = useSelect()

  // This memo is an optimization to avoid re-rendering the entire
  // EntryOverviewEditor after usePage causes a scroll event triggered
  // rerender that only effects the page title.
  const pageContent = useMemo(
    () => (
      <>
        <Box
          sx={{
            marginTop: -1,
          }}
        >
          <EntryOverviewEditor />
        </Box>
        {isSelect && <EntrySection />}
      </>
    ),
    [isSelect],
  )

  return (
    <>
      {isPage && <EntryPageTitle />}
      {pageContent}
    </>
  )
}
