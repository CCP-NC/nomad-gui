import ProcessStatus, {ProcessStatusType} from '../../components/ProcessStatus'
import NavAbout from '../../components/navigation/NavAbout'
import useRouteData from '../../components/routing/useRouteData'
import CopyToClipboard from '../../components/values/Actions/CopyToClipboard/CopyToClipboard'
import Id from '../../components/values/Formats/Id/Id'
import Value from '../../components/values/Value/Value'
import {EntryRequest} from '../../models/requestModels'
import {EntryResponse} from '../../models/responseModels'

export default function EntryNavAbout() {
  const {mainfile_path, process_status, entry_id} = useRouteData<
    EntryRequest,
    EntryResponse
  >()
  return (
    <NavAbout label='entry' title={mainfile_path as string}>
      <Value value={entry_id} fullWidth>
        <Id />
        <CopyToClipboard />
      </Value>
      <ProcessStatus status={process_status as ProcessStatusType} />
    </NavAbout>
  )
}
