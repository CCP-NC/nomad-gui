import {Card, CardContent, Typography} from '@mui/material'

import {PageActions} from '../../components/page/PageActions'

export default function AppearanceSubpage() {
  return (
    <>
      <PageActions title='Appearance' />
      <Card>
        <CardContent>
          <Typography variant='h2'>[Theme switch placeholder]</Typography>
        </CardContent>
      </Card>
    </>
  )
}
