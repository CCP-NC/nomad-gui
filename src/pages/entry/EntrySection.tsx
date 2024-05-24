import {Edit} from '@mui/icons-material'
import {Button, Paper} from '@mui/material'

import JsonViewer from '../../components/fileviewer/JsonViewer'
import {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {JSONObject} from '../../utils/types'

export const EntrySection = () => {
  const {fullMatch} = useRoute()
  const data = useRouteData()

  return (
    <>
      <PageTitle
        title={fullMatch[fullMatch.length - 1].path}
        actions={
          <Button startIcon={<Edit />} variant='contained'>
            edit
          </Button>
        }
      />
      <Paper sx={{padding: 2}}>
        <JsonViewer value={data as JSONObject} defaultInspectDepth={1} />
      </Paper>
    </>
  )
}
