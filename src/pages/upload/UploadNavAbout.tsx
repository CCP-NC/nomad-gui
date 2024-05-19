import ProcessStatus, {ProcessStatusType} from '../../components/ProcessStatus'
import Visibility from '../../components/Visibility'
import NavAbout from '../../components/navigation/NavAbout'
import {routesEqual} from '../../components/routing/normalizeRoute'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import CopyToClipboard from '../../components/values/Actions/CopyToClipboard/CopyToClipboard'
import Id from '../../components/values/Formats/Id/Id'
import Value from '../../components/values/Value/Value'
import entryRoute from '../entry/entryRoute'
import uploadRoute from './uploadRoute'

export default function UploadNavAbout() {
  const {upload_name, published, with_embargo, process_status, upload_id} =
    useRouteData(uploadRoute)
  const {fullMatch, index, url} = useRoute(uploadRoute)
  const isEntryRoute = routesEqual(
    entryRoute,
    fullMatch[index + 2]?.route as typeof entryRoute,
  )
  return (
    <NavAbout
      label='project'
      title={upload_name as string}
      overviewUrl={isEntryRoute ? url({}) : undefined}
    >
      <Value value={upload_id} fullWidth>
        <Id />
        <CopyToClipboard />
      </Value>
      <Visibility
        status={published || with_embargo ? 'everyone' : 'only you'}
      />
      <ProcessStatus status={process_status as ProcessStatusType} />
    </NavAbout>
  )
}
