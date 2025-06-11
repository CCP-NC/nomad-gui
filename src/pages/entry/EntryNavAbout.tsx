import {Stack} from '@mui/material'

import NavAbout from '../../components/navigation/NavAbout'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import Value from '../../components/values/containers/Value'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import {EntryMetadataResponse} from '../../models/graphResponseModels'

export function EntryNavAbout({entry}: {entry: EntryMetadataResponse}) {
  return (
    <NavAbout label='entry' title=''>
      <Stack sx={{width: '100%'}}>
        <Value value={entry.entry_id} label='Entry ID' fullWidth>
          <Id />
          <CopyToClipboard />
        </Value>
        <Value value={entry.entry_type} label='Entry type' fullWidth>
          <Text />
          <CopyToClipboard />
        </Value>
        {/* <Value value={entry.entry_name} label='Entry name' fullWidth>
          <Text />
          <CopyToClipboard />
        </Value> */}
      </Stack>
    </NavAbout>
  )
}
