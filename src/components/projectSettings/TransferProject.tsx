import {Box, Card, CardContent, Typography} from '@mui/material'

import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import TransferProjectButton from '../../pages/project/transfer/TransferProjectButton'

export type TransferProjectProps = {
  project: ProjectResponse
}

const TransferProject = ({project}: TransferProjectProps) => {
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
          <TransferProjectButton project={project} />
        </Box>
      </CardContent>
    </Card>
  )
}

export default TransferProject
