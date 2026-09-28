import {Box, Card, CardContent, Typography} from '@mui/material'

import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {DoiChip} from '../project/DoiChip'
import AssignProjectDoiButton from './AssignProjectDoiButton'

export type ProjectDoiProps = {
  project: ProjectResponse
  canAssign?: boolean
}

const ProjectDoi = ({project, canAssign = true}: ProjectDoiProps) => {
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
            {!canAssign && (
              <Typography variant='body2' color='text.secondary'>
                Only the project owner can assign a DOI.
              </Typography>
            )}
            <Box display='flex' justifyContent='flex-end'>
              <AssignProjectDoiButton project={project} disabled={!canAssign} />
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default ProjectDoi
