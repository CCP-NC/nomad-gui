import {Card, CardContent, Typography} from '@mui/material'

import {TokenIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import AppTokenForm from './AppTokenForm'

export function AppTokenCard() {
  return (
    <Card>
      <CardContent>
        <Typography>
          A script/app can interact with NOMAD using your account via an app
          token.
        </Typography>
        <Typography>
          Change the expiration date below and click on the button to copy the
          app token to your clipboard.
        </Typography>
        <AppTokenForm sx={{mt: 1}} />
      </CardContent>
    </Card>
  )
}

export default function TokensSubpage() {
  return (
    <>
      <PageActions icon={<TokenIcon color='primary' />} title='App Token' />
      <AppTokenCard />
    </>
  )
}
