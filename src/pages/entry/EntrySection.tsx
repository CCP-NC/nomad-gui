import {Box, useMediaQuery, useTheme} from '@mui/material'

import Section from '../../components/archive/Section'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import useSelect from '../../components/navigation/useSelect'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import {navigationWidth} from '../../constants'
import usePermissions from '../../hooks/usePermissions'
import useEntry from './EntryContext'
import entryRoute from './entryRoute'

function PreviewSideBar() {
  const theme = useTheme()
  const large = useMediaQuery(theme.breakpoints.up('xl'))
  return <Box sx={{width: large ? `${navigationWidth}px` : 0, minWidth: 0}} />
}

export default function EntrySection() {
  const {path} = useRoute()
  const {canWrite} = usePermissions()
  const {isPage} = useSelect()
  const {preview} = useSearch(entryRoute)
  const sectionPath = path.slice('archive'.length + 1)
  const {index} = useEntry()

  // An entry is only editable if the user has the permissions to write to it and the data
  // comes from an ArchiveParser. NOTE: Another alternative would be to recursively check
  // if any of the subsections contains quantities with ELN annotations, but we don't do
  // this here may not have all the full definitions (e.g. YAML schemas), and a recursive
  // check can become expensive.
  const writable = canWrite && isPage
  const editable =
    sectionPath.startsWith('data') &&
    !preview &&
    index.parser_name === 'parsers/archive' &&
    writable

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
          <Section path={sectionPath} writable={writable} editable={editable} />
        </Box>
        <PreviewSideBar />
      </Box>
    </ErrorBoundary>
  )
}
