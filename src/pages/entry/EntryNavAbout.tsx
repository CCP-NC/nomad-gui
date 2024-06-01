import {Box} from '@mui/material'

import ProcessStatus from '../../components/ProcessStatus'
import NavAbout from '../../components/navigation/NavAbout'
import useRouteData from '../../components/routing/useRouteData'
import CopyToClipboard from '../../components/values/Actions/CopyToClipboard/CopyToClipboard'
import Id from '../../components/values/Formats/Id/Id'
import Value from '../../components/values/Value/Value'
import {EntryRequest} from '../../models/requestModels'
import {EntryResponse} from '../../models/responseModels'

export default function EntryNavAbout() {
  const entry = useRouteData<EntryRequest, EntryResponse>()
  const {mainfile_path, entry_id} = entry
  return (
    <NavAbout label='entry' title={mainfile_path as string}>
      <Box sx={{flexGrow: 1}}>
        <Value value={entry_id}>
          <Id />
          <CopyToClipboard />
        </Value>
      </Box>
      <ProcessStatus entity={entry} variant='icon' />
    </NavAbout>
  )
}
