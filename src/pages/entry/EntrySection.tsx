import {Box, Card, CardContent, CardHeader} from '@mui/material'
import {useMemo} from 'react'

import Section from '../../components/archive/Section'
import JsonViewer from '../../components/fileviewer/JsonViewer'
import useSelect from '../../components/navigation/useSelect'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import useSearch from '../../components/routing/useSearch'
import useViewWriteAbilities from '../../hooks/useViewWriteAbilities'
import {MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {JSONObject} from '../../utils/types'
import EntryPageTitle from './EntryPageTitle'
import entryRoute from './entryRoute'
import useEntryRouteData from './useEntryRouteData'

const sortRawDataKeys = (a: string, b: string) => {
  if (a.startsWith('m_') === b.startsWith('m_')) {
    return a.localeCompare(b)
  }
  if (a.startsWith('m_')) {
    return -1
  }
  return 1
}

const nonEditableSections = ['results', 'metadata']

export default function EntrySection() {
  const {isLeaf, fullMatch} = useRoute()
  const data = useRouteData<MSectionRequest, MSectionResponse>()
  const {parser_name} = useEntryRouteData()
  const {canWrite} = useViewWriteAbilities()
  const {isPage} = useSelect()
  const {preview} = useSearch(entryRoute)

  const startIndex = useMemo(
    () => fullMatch.findIndex((match) => match.route.path === 'archive'),
    [fullMatch],
  )
  const sectionPath = useMemo(() => {
    if (!isLeaf) {
      return ''
    }
    return fullMatch
      .slice(startIndex + 1)
      .map((match) => match.path)
      .join('/')
  }, [fullMatch, isLeaf, startIndex])

  if (!isLeaf) {
    return <Outlet />
  }

  const editable =
    canWrite &&
    isPage &&
    sectionPath !== '' &&
    !nonEditableSections.find((s) => sectionPath.startsWith(s)) &&
    parser_name === 'parsers/archive' &&
    !preview

  const title =
    fullMatch.length === startIndex + 1
      ? 'Entry Data'
      : `Section ${fullMatch[fullMatch.length - 1].path}`

  return (
    <>
      <EntryPageTitle title={title} />
      <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
        <Section path={sectionPath} editable={editable} />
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
