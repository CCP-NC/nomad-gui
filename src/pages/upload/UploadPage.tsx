import {Box, Divider, Typography} from '@mui/material'

import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {UploadRequest} from '../../models/requestModels'
import {UploadResponse} from '../../models/responseModels'
import UploadFilesNavigation from './UploadFilesNavigation'

export default function UploadPage() {
  const {fullMatch, index, url} = useRoute()
  const {upload_name} = useRouteData<UploadRequest, UploadResponse>()
  const leafPath = fullMatch[index + 1]?.path
  const tab = leafPath === '' ? 'overview' : leafPath

  return (
    <Page
      fullwidth={tab !== 'overview'}
      navigation={
        <>
          <Box sx={{marginY: 2, paddingX: 2}}>
            <Typography variant='h2' color='primary'>
              {upload_name}
            </Typography>
          </Box>
          <Divider />
          <NavItem
            label='overview'
            selected={tab === 'overview'}
            component={Link}
            to={url({path: ''})}
          />
          <NavItem
            label='files'
            selected={tab === 'files'}
            expanded={tab === 'files'}
            expandable
            component={Link}
            to={url({path: 'files'})}
          >
            {'files' && <UploadFilesNavigation />}
          </NavItem>
          <NavItem
            label='entries'
            selected={tab === 'entries'}
            component={Link}
            to={url({path: 'entries'})}
          />
          <NavItem
            label='settings'
            selected={tab === 'settings'}
            component={Link}
            to={url({path: 'settings'})}
          />
        </>
      }
    >
      <Outlet />
    </Page>
  )
}
