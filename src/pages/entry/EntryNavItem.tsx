import {Box} from '@mui/material'

import ProcessStatus, {ProcessStatusType} from '../../components/ProcessStatus'
import useRouteData from '../../components/routing/useRouteData'
import CopyToClipboard from '../../components/values/CopyToClipboard/CopyToClipboard'
import IdValue from '../../components/values/IdValue/IdValue'
import TextValue from '../../components/values/TextValue/TextValue'
import Value from '../../components/values/Value/Value'
import {EntryRequest} from '../../models/requestModels'
import {EntryResponse} from '../../models/responseModels'

export default function EntryNavItem() {
  const {mainfile_path, process_status, entry_id} = useRouteData<
    EntryRequest,
    EntryResponse
  >()
  return (
    <Box sx={{paddingY: 1, paddingX: 2}}>
      <Value value={mainfile_path as string} fullWidth>
        <TextValue
          sx={{
            color: (theme) => theme.palette.primary.main,
            fontWeight: 'bold',
            fontSize: '1.2rem',
            marginBottom: 1,
          }}
        />
      </Value>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexDirection: 'row',
          gap: 2,
        }}
      >
        <Value value={entry_id} fullWidth>
          <IdValue />
          <CopyToClipboard />
        </Value>
        <ProcessStatus status={process_status as ProcessStatusType} />
      </Box>
    </Box>
  )
}
