import {Edit} from '@mui/icons-material'
import {CardActions, CardContent, CardHeader, IconButton} from '@mui/material'
import Card from '@mui/material/Card'

import JsonViewer from '../../components/fileviewer/JsonViewer'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'

export const EntrySection = () => {
  const {fullMatch} = useRoute()
  const data = useRouteData()

  return (
    <Card>
      <CardHeader
        title={fullMatch[fullMatch.length - 1].path}
        action={
          <IconButton aria-label='edit'>
            <Edit />
          </IconButton>
        }
      />
      <CardContent sx={{'& > pre': {marginY: 0}, paddingY: 0}}>
        <JsonViewer value={data} />
      </CardContent>
      <CardActions></CardActions>
    </Card>
  )
}
