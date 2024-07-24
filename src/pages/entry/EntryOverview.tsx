import GoToIcon from '@mui/icons-material/ChevronRight'
import {Box, Button, Typography} from '@mui/material'
import {useMemo} from 'react'

import EntryDataEditor from '../../components/editor/EntryDataEditor'
import {LayoutItem} from '../../components/layout/Layout'
import useSelect from '../../components/navigation/useSelect'
import {PageTitle} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {MSectionResponse} from '../../models/responseModels'
import {Section} from '../../utils/metainfo'
import UploadMetadataEditor from '../upload/UploadMetadataEditor'
import EntryMetadataEditor from './EntryMetadataEditor'
import EntrySubSectionTable from './EntrySubSectionTable'
import entryRoute, {archiveRoute} from './entryRoute'

function EntryOverviewEditor() {
  const {archive} = useRouteData(entryRoute)
  const schema = (archive?.data as MSectionResponse)?.m_def as Section
  const {isPage} = useSelect()

  const layout = useMemo(() => {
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
  }, [schema])

  return (
    <>
      <Box sx={{marginBottom: 2}}>
        <UploadMetadataEditor />
      </Box>
      <Box sx={{marginBottom: 4}}>
        <EntryMetadataEditor editable={isPage} expandedByDefault={isPage} />
      </Box>
      {isPage &&
        (layout ? (
          <EntryDataEditor layout={layout} />
        ) : (
          <Typography color={'error'}>No layout defined</Typography>
        ))}
    </>
  )
}

export default function EntryOverview() {
  const {url} = useRoute()
  const {upload_id, mainfile_path} = useRouteData(entryRoute)
  const {isPage, isSelect} = useSelect()
  const rootSectionData = useRouteData(archiveRoute)

  const actions = (
    <Button
      variant='contained'
      component={Link}
      to={url({
        path: `/uploads/${upload_id}/files/${mainfile_path}`,
      })}
      endIcon={<GoToIcon />}
    >
      Go to File
    </Button>
  )

  return (
    <>
      {isPage && <PageTitle actions={actions} />}
      <EntryOverviewEditor />
      {isSelect && <EntrySubSectionTable data={rootSectionData} />}
    </>
  )
}
