import {Box, useMediaQuery, useTheme} from '@mui/material'

import Section from '../../components/archive/Section'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import useSelect from '../../components/navigation/useSelect'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import {navigationWidth} from '../../constants'
import useViewWriteAbilities from '../../hooks/useViewWriteAbilities'
import entryRoute from './entryRoute'

const nonEditableSections = ['results', 'metadata']

function PreviewSideBar() {
  const theme = useTheme()
  const large = useMediaQuery(theme.breakpoints.up('xl'))
  return <Box sx={{width: large ? `${navigationWidth}px` : 0, minWidth: 0}} />
}

export default function EntrySection() {
  const {path} = useRoute()
  const {canWrite} = useViewWriteAbilities()
  const {isPage} = useSelect()
  const {preview} = useSearch(entryRoute)
  const sectionPath = path.slice('archive'.length + 1)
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
          <Section path={sectionPath} editable={editable} />
        </Box>
        <PreviewSideBar />
      </Box>
    </ErrorBoundary>
  )
}
