import {Box, Divider, Typography} from '@mui/material'
import {Link, Redirect} from 'wouter'

import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'
import {useRouteData} from '../../hooks/useData'
import {Outlet, useRoute} from '../../hooks/useRoute'
import {UploadRequest} from '../../models/requestModels'
import {UploadResponse} from '../../models/responseModels'
import UploadFilesNavigation from './UploadFilesNavigation'

export default function UploadPage() {
  const {fullMatch, index, isLeaf, relativePath} = useRoute()
  const {upload_name} = useRouteData<UploadRequest, UploadResponse>()
  const tab = fullMatch[index + 1]?.path || 'files'

  if (isLeaf) {
    return <Redirect to={relativePath('files')} />
  }

  return (
    <Page
      sx={{'& .NomadPage-navigation': {padding: 0, width: '300px'}}}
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
            to={relativePath('overview')}
          />
          <NavItem
            label='files'
            selected={tab === 'files'}
            expanded={tab === 'files'}
            expandable
            component={Link}
            to={relativePath('files')}
          >
            {'files' && <UploadFilesNavigation />}
          </NavItem>
          <NavItem
            label='entries'
            selected={tab === 'entries'}
            component={Link}
            to={relativePath('entries')}
          />
          <NavItem
            label='settings'
            selected={tab === 'settings'}
            component={Link}
            to={relativePath('settings')}
          />
        </>
      }
    >
      <Box sx={{marginTop: 4}}>
        <Outlet />
      </Box>
    </Page>
  )
}
