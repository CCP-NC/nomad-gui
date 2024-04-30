import GoToIcon from '@mui/icons-material/ChevronRight'
import {Button, FormControl, Input, InputLabel, Typography} from '@mui/material'
import path from 'path-browserify'

import EntryEditor from '../../components/editor/EntryEditor'
import {LayoutItem} from '../../components/layout/Item'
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
  const layout = schema?.m_annotations?.layout as unknown as
    | LayoutItem
    | undefined

  if (!layout) {
    return <Typography color={'error'}>No layout defined</Typography>
  }

  return <EntryEditor layout={layout} />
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
      <Typography sx={{mb: 4}}>
        Here we can have basic information about the entry: name, id, processing
        status. But mostly it should be about basic entry (meta)data (esp. for
        ELNs) like title, authors, description, tags, links, references. Here
        also all the schema specific cards will be.
      </Typography>
      <EntryOverviewEditor />
      <FormControl variant='standard' fullWidth>
        <InputLabel shrink disableAnimation>
          The label
        </InputLabel>
        <Input value='test value' sx={{borderBottom: 'none'}} />
      </FormControl>
    </>
  )
}
