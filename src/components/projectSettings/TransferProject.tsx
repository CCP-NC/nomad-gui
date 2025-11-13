import {Box, Card, CardContent, Typography} from '@mui/material'

import TransferProjectButton from '../../pages/project/transfer/TransferProjectButton'

const TransferProject = () => {
  return (
    <Card>
      <CardContent>
        <Typography variant='h2' sx={{mb: 2}}>
          Transfer Project
        </Typography>
        <Typography variant='body1'>
          This feature allows you to transfer a published project to an external
          deployment. The transferred project will remain published in the
          target system under the embargo period you select.
        </Typography>
        <Box display='flex' justifyContent='flex-end'>
          <TransferProjectButton />
        </Box>
      </CardContent>
    </Card>
  )
}

export default TransferProject
