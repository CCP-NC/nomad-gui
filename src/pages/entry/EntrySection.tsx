import {Box, Card, CardContent, CardHeader} from '@mui/material'
import {useMemo} from 'react'

import ErrorBoundary from '../../components/ErrorBoundary'
import Section from '../../components/archive/Section'
import JsonViewer from '../../components/fileviewer/JsonViewer'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {JSONObject} from '../../utils/types'
import EntryPageTitle from './EntryPageTitle'
import EntrySubSectionTable from './EntrySubSectionTable'

const sortRawDataKeys = (a: string, b: string) => {
  if (a.startsWith('m_') === b.startsWith('m_')) {
    return a.localeCompare(b)
  }
  if (a.startsWith('m_')) {
    return -1
  }
  return 1
}

export default function EntrySection() {
  const {isLeaf, fullMatch} = useRoute()
  const data = useRouteData<MSectionRequest, MSectionResponse>()
  const sectionPath = useMemo(() => {
    if (!isLeaf) {
      return ''
    }
    const startIndex = fullMatch.findIndex(
      (match) => match.route.path === 'archive',
    )
    return fullMatch
      .slice(startIndex + 1)
      .map((match) => match.path)
      .join('/')
  }, [fullMatch, isLeaf])

  if (!isLeaf) {
    return <Outlet />
  }

  return (
    <>
      <EntryPageTitle title={fullMatch[fullMatch.length - 1].path} />
      <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
        <ErrorBoundary>
          <EntrySubSectionTable data={data} />
        </ErrorBoundary>
        <ErrorBoundary>
          {data.m_def && data.m_def.name !== 'EntryArchive' && (
            <Section path={sectionPath} editable />
          )}
        </ErrorBoundary>
        <Card>
          <CardHeader title='Raw data' />
          <CardContent>
            <JsonViewer
              value={data as JSONObject}
              defaultInspectDepth={1}
              objectSortKeys={sortRawDataKeys}
            />
          </CardContent>
        </Card>
      </Box>
    </>
  )
}
