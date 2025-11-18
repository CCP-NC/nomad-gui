import {Box, Button} from '@mui/material'

import PlaceholderAction from '../../utils/PlaceholderAction'
import {SxProps} from '../../utils/types'
import CreateProjectAction from './CreateProjectAction'

export default function ProjectsActions({sx}: SxProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-start',
        flexWrap: 'wrap',
        gap: 1,
        ...sx,
      }}
    >
      <CreateProjectAction />
      <PlaceholderAction
        component={Button}
        variant={'outlined' as unknown as 'outlined'}
        description={
          <div>Will open a dialog for instantiating an example project.</div>
        }
      >
        Add Example Project
      </PlaceholderAction>
    </Box>
  )
}
