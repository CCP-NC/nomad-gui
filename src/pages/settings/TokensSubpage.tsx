import {Card, CardContent, Typography} from '@mui/material'

import {PageTitle} from '../../components/page/Page'
import AppTokenForm from './AppTokenForm'

export function AppTokenCard() {
  return (
    <Card>
      <CardContent>
        <Typography variant='h2'>App Token</Typography>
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
      <PageTitle>Tokens</PageTitle>
      <AppTokenCard />
    </>
  )
}
