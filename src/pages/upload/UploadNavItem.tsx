import {Box} from '@mui/material'

import ProcessStatus, {ProcessStatusType} from '../../components/ProcessStatus'
import Visibility from '../../components/Visibility'
import NavItem from '../../components/navigation/NavItem'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import CopyToClipboard from '../../components/values/CopyToClipboard/CopyToClipboard'
import IdValue from '../../components/values/IdValue/IdValue'
import TextValue from '../../components/values/TextValue/TextValue'
import Value from '../../components/values/Value/Value'
import entryRoute from '../entry/entryRoute'
import uploadRoute from './uploadRoute'

export default function UploadNavItem() {
  const {upload_name, published, with_embargo, process_status, upload_id} =
    useRouteData(uploadRoute)
  const {fullMatch, index, url} = useRoute(uploadRoute)
  const isEntryRoute =
    fullMatch[index + 2]?.route?.routeId === entryRoute.routeId
  return (
    <>
      <Box sx={{paddingY: 1, paddingX: 2}}>
        <Value value={upload_name} fullWidth>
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
          <Value value={upload_id} fullWidth>
            <IdValue />
            <CopyToClipboard />
          </Value>
          <Visibility
            status={published || with_embargo ? 'everyone' : 'only you'}
          />
          <ProcessStatus status={process_status as ProcessStatusType} />
        </Box>
      </Box>
      {isEntryRoute && (
        <NavItem
          label='OVERVIEW'
          component={Link}
          to={url({})}
          sx={{marginBottom: 0.5}}
        />
      )}
    </>
  )
}
