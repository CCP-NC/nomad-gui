import {Stack} from '@mui/material'

import ProcessStatus from '../../components/misc/ProcessStatus'
import NavAbout from '../../components/navigation/NavAbout'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Text from '../../components/values/primitives/Text'
import {UploadResponse} from '../../models/graphResponseModels'

export type UploadProcessingNavAboutProps = {
  upload: UploadResponse
}

export default function UploadProcessingNavAbout({
  upload,
}: UploadProcessingNavAboutProps) {
  return (
    <NavAbout
      label='Processing'
      title=''
      icon={<ProcessStatus entity={upload} variant='icon' />}
    >
      <Stack sx={{width: '100%'}}>
        <Value
          value={upload.process_status}
          label='Processing status'
          fullWidth
        >
          <Text />
        </Value>
        <Value
          value={upload.complete_time}
          label='Completion datetime'
          fullWidth
        >
          <Datetime variant='datetime' />
          <CopyToClipboard />
        </Value>
      </Stack>
    </NavAbout>
  )
}
