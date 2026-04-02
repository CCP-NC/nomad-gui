import {Box, Card, CardContent, Typography} from '@mui/material'

import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import CopyToClipboard from '../values/actions/CopyToClipboard'
import Value from '../values/containers/Value'
import Link from '../values/primitives/Link'
import AssignProjectDoiButton from './AssignProjectDoiButton'

export type ProjectDoiProps = {
  project: ProjectResponse
}

const ProjectDoi = ({project}: ProjectDoiProps) => {
  return (
    <Card>
      <CardContent>
        {project.doi ? (
          <Value
            value={`https://doi.org/${project.doi.id}`}
            label='DOI'
            labelActions={
              <CopyToClipboard tooltipProps={{enterDelay: 0, leaveDelay: 0}} />
            }
          >
            <Link />
          </Value>
        ) : (
          <>
            <Typography variant='body1'>
              You can assign a DOI to this project at DataCite. The project must
              be archived first.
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
