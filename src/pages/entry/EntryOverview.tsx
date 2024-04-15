import GoToIcon from '@mui/icons-material/ChevronRight'
import {Button, Paper, Typography} from '@mui/material'
import path from 'path-browserify'
import {PropsWithChildren, useMemo} from 'react'

import {PageTitle} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useDataForRoute from '../../components/routing/useDataForRoute'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {EntryRequest} from '../../models/requestModels'
import entryRoute from './entryRoute'

function Card({children}: PropsWithChildren) {
  return <Paper sx={{padding: 2}}>{children}</Paper>
}

function MaterialCard() {
  const request = useMemo(
    () =>
      ({
        archive: {
          material: '*',
        },
      } as EntryRequest), // TODO is the as EntryQuery really necessary
    [],
  )
  const {data} = useDataForRoute({request, route: entryRoute})

  if (!data) {
    return <Card>loading..</Card>
  }

  return (
    <Card>
      <pre>{JSON.stringify(data?.archive?.material, null, 2)}</pre>
    </Card>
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
      <Typography sx={{mb: 4}}>
        Here we can have basic information about the entry: name, id, processing
        status. But mostly it should be about basic entry (meta)data (esp. for
        ELNs) like title, authors, description, tags, links, references. Here
        also all the schema specific cards will be.
      </Typography>
      <MaterialCard />
    </>
  )
}
