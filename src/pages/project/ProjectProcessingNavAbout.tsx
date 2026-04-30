import {Stack} from '@mui/material'

import ProcessStatus from '../../components/misc/ProcessStatus'
import NavAbout from '../../components/navigation/NavAbout'
import CopyToClipboardAction from '../../components/values/actions/CopyToClipboardAction'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Text from '../../components/values/primitives/Text'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

export type ProjectProcessingNavAboutProps = {
  project: ProjectResponse
}

export default function ProjectProcessingNavAbout({
  project,
}: ProjectProcessingNavAboutProps) {
  return (
    <NavAbout
      label='Processing'
      title=''
      icon={<ProcessStatus entity={project} variant='icon' />}
    >
      <Stack sx={{width: '100%'}}>
        <Value
          value={project.process_status}
          label='Processing status'
          fullWidth
        >
          <Text />
        </Value>
        <Value
          value={project.complete_time}
          label='Completion datetime'
          fullWidth
        >
          <Datetime variant='datetime' />
          <CopyToClipboardAction />
        </Value>
      </Stack>
    </NavAbout>
  )
}
