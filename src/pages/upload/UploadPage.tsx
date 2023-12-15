import {Divider} from '@mui/material'

import Nav, {NavCurrent} from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import RecentNav, {RecentPage} from '../../components/navigation/RecentNav'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import useRecent from '../../hooks/useRecent'
import UploadFilesNav from './UploadFilesNav'
import UploadNavAbout from './UploadNavAbout'
import uploadRoute from './uploadRoute'

export default function UploadPage() {
  const {fullMatch, index, url} = useRoute()
  const leafPath = fullMatch[index + 1]?.path
  const tab = leafPath === '' ? 'overview' : leafPath
  const {upload_id, upload_name} = useRouteData(uploadRoute)
  useRecent<RecentPage>('global', 'uploads', {
    [upload_id as string]: {
      url: `/uploads/${upload_id}`,
      id: upload_id as string,
      name: upload_name as string,
    },
  })

  return (
    <Page
      fullwidth={tab !== 'overview'}
      navigation={
        <Nav>
          <div>
            <NavItem
              label='projects'
              component={Link}
              to={url({path: '../../uploads'})}
            />
          </div>
          <NavCurrent>
            <UploadNavAbout />
            <NavItem
              label='project overview'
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
            <Divider />
            <RecentNav
              label='Recently Viewed Entries'
              scope={'upload'}
              storageKey={upload_id as string}
            />
          </NavCurrent>
        </Nav>
      }
    >
      <Outlet />
    </Page>
  )
}
