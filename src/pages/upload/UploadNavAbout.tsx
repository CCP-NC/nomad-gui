import {Stack} from '@mui/material'

import NavAbout from '../../components/navigation/NavAbout'
import useRoute from '../../components/routing/useRoute'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import {UploadResponse} from '../../models/graphResponseModels'

export type UploadNavAboutProps = {
  upload: UploadResponse
}

export default function UploadNavAbout({upload}: UploadNavAboutProps) {
  const {url} = useRoute()
  const uploadUrl = `/uploads/${upload.upload_id}`
  const isUploadPage = uploadUrl === url({})

  return (
    <NavAbout
      label='Project'
      title=''
      overviewUrl={isUploadPage ? undefined : uploadUrl}
      selectUrl={isUploadPage ? undefined : `${uploadUrl}/files`}
    >
      <Stack sx={{width: '100%'}}>
        <Value value={upload.upload_id} label='Project ID' fullWidth>
          <Id abbreviated />
          <CopyToClipboard />
        </Value>
        <Value value={upload.upload_name} label='Project name' fullWidth>
          <Text />
          <CopyToClipboard />
        </Value>
        <Value
          value={upload.upload_create_time}
          label='Project create time'
          fullWidth
        >
          <Datetime variant='datetime' />
          <CopyToClipboard />
        </Value>
      </Stack>
    </NavAbout>
  )
}
