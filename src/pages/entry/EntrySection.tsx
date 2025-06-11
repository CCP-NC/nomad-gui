import {useMemo} from 'react'

import Section from '../../components/archive/Section'
import useSelect from '../../components/navigation/useSelect'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import useViewWriteAbilities from '../../hooks/useViewWriteAbilities'
import {assert} from '../../utils/utils'
import EntryPageTitle from './EntryPageTitle'
import entryRoute from './entryRoute'
import useEntryRouteData from './useEntryRouteData'

const nonEditableSections = ['results', 'metadata']

export default function EntrySection() {
  const {isLeaf, fullMatch} = useRoute()
  const {parser_name} = useEntryRouteData()
  const {canWrite} = useViewWriteAbilities()
  const {isPage} = useSelect()
  const {preview} = useSearch(entryRoute)

  const startIndex = useMemo(() => {
    const index = fullMatch.findIndex((match) => match.route.path === 'archive')
    assert(index !== -1, 'not an archive route')
    return index
  }, [fullMatch])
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
      ? 'Entry archive'
      : `Section ${fullMatch[fullMatch.length - 1].path}`

  return (
    <>
      <EntryPageTitle title={title} />
      <Section path={sectionPath} editable={editable} />
    </>
  )
}
