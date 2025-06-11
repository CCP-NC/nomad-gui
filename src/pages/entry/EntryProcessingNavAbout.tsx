import {Stack} from '@mui/material'

import NavAbout from '../../components/navigation/NavAbout'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Text from '../../components/values/primitives/Text'
import {EntryMetadataResponse} from '../../models/graphResponseModels'

export type EntryProcessingNavAboutProps = {
  entry: EntryMetadataResponse
}

export default function EntryProcessingNavAbout({
  entry,
}: EntryProcessingNavAboutProps) {
  return (
    <NavAbout label='Processing' title=''>
      <Stack sx={{width: '100%'}}>
        <Value value={entry.mainfile} label='Mainfile' fullWidth>
          <Text displayStringProps={{ellipsis: 'left'}} />
          <CopyToClipboard />
        </Value>
        {/* <Value
          value={entry.entry_create_time}
          label='Entry create time'
          fullWidth
        >
          <Datetime variant='datetime' />
          <CopyToClipboard />
        </Value> */}
        <Value
          value={entry.last_processing_time}
          label='Last processing time'
          fullWidth
        >
          <Datetime variant='datetime' />
          <CopyToClipboard />
        </Value>
        <Value value={entry.nomad_version} label='Processing version' fullWidth>
          <Text />
          <CopyToClipboard />
        </Value>
        <Value value={entry.parser_name} label='Parser name' fullWidth>
          <Text />
          <CopyToClipboard />
        </Value>
      </Stack>
    </NavAbout>
  )
}
