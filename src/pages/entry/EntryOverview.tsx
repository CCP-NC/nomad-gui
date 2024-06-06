import GoToIcon from '@mui/icons-material/ChevronRight'
import {Box, Button, Typography} from '@mui/material'
import path from 'path-browserify'
import {useMemo} from 'react'

import EditorContext from '../../components/editor/EditorContext'
import EntryDataEditor from '../../components/editor/EntryDataEditor'
import EntryMetadataEditor from '../../components/editor/EntryMetadataEditor'
import UploadMetadataEditor from '../../components/editor/UploadMetadataEditor'
import {LayoutItem} from '../../components/layout/Layout'
import {PageTitle} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {MSectionResponse} from '../../models/responseModels'
import {Section} from '../../utils/metainfo'
import entryRoute from './entryRoute'

function EntryOverviewEditor() {
  const {archive} = useRouteData(entryRoute)
  const schema = (archive?.data as MSectionResponse)?.m_def as Section
  const layout = useMemo(() => {
    const layouts = schema?.m_annotations?.layout as unknown as
      | LayoutItem
      | LayoutItem[]
      | undefined
    if (Array.isArray(layouts)) {
      return layouts[0]
    }
    return layouts
  }, [schema])

  return (
    <EditorContext>
      <Box sx={{marginBottom: 2}}>
        <UploadMetadataEditor />
      </Box>
      <Box sx={{marginBottom: 4}}>
        <EntryMetadataEditor editable expandedByDefault />
      </Box>
      {layout ? (
        <EntryDataEditor layout={layout} />
      ) : (
        <Typography color={'error'}>No layout defined</Typography>
      )}
    </EditorContext>
  )
}

export default function EntryOverview() {
  const {url} = useRoute()
  const {upload_id, mainfile_path} = useRouteData(entryRoute)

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
      <PageTitle
        title={path.basename(mainfile_path as string)}
        actions={actions}
      />
      <EntryOverviewEditor />
    </>
  )
}
