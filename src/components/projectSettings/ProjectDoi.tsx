import {Box, Card, CardContent, Typography} from '@mui/material'

import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {DoiChip} from '../project/DoiChip'
import AssignProjectDoiButton from './AssignProjectDoiButton'

export type ProjectDoiProps = {
  project: ProjectResponse
}

const ProjectDoi = ({project}: ProjectDoiProps) => {
  return (
    <Card>
      <CardContent>
        {project.doi ? (
          <DoiChip doiId={project.doi.id!} />
        ) : (
          <>
            <Typography variant='body1'>
              You can assign a DOI to this project at DataCite. The project must
              be published first.
            </Typography>
            <Box display='flex' justifyContent='flex-end'>
              <AssignProjectDoiButton project={project} />
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default ProjectDoi
