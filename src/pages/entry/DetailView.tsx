import {Edit} from '@mui/icons-material'
import {CardActions, CardContent, CardHeader, IconButton} from '@mui/material'
import Card from '@mui/material/Card'

import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'

export const DetailView = () => {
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
        <pre>{JSON.stringify(data, null, 2)}</pre>
      </CardContent>
      <CardActions></CardActions>
    </Card>
  )
}
