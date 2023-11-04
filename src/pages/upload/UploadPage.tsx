import {Box, Divider, Typography} from '@mui/material'
import {Link, Redirect} from 'wouter'
import NavMenuItem from '../../components/page/NavMenuItem'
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
          <NavMenuItem
            label='overview'
            selected={tab === 'overview'}
            component={Link}
            to={relativePath('overview')}
          />
          <NavMenuItem
            label='files'
            selected={tab === 'files'}
            expanded={tab === 'files'}
            expandable
            expandIconPosition='end'
            component={Link}
            to={relativePath('files')}
          >
            {tab === 'files' && <UploadFilesNavigation />}
          </NavMenuItem>
          <NavMenuItem
            label='entries'
            selected={tab === 'entries'}
            component={Link}
            to={relativePath('entries')}
          />
          <NavMenuItem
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
