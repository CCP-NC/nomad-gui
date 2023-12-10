import {Divider} from '@mui/material'

import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import UploadFilesNav from './UploadFilesNav'
import UploadNavItem from './UploadNavItem'

export default function UploadPage() {
  const {fullMatch, index, url} = useRoute()
  const leafPath = fullMatch[index + 1]?.path
  const tab = leafPath === '' ? 'overview' : leafPath

  return (
    <Page
      fullwidth={tab !== 'overview'}
      navigation={
        <>
          <NavItem
            label='projects'
            component={Link}
            to={url({path: '../../uploads'})}
            sx={{marginBottom: 0.5}}
          />
          <Divider />
          <UploadNavItem />
          <NavItem
            label='overview'
            selected={tab === 'overview'}
            highlighted={tab === 'overview'}
            component={Link}
            to={url({path: ''})}
          />
          <UploadFilesNav
            expanded={tab !== 'files' ? false : undefined}
            selected={tab === 'files'}
          />
          <NavItem
            label='entries'
            selected={tab === 'entries'}
            highlighted={tab === 'entries'}
            component={Link}
            to={url({path: 'entries'})}
          />
          <NavItem
            label='settings'
            selected={tab === 'settings'}
            highlighted={tab === 'settings'}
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
