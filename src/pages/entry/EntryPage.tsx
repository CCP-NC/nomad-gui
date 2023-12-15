import Nav, {NavCurrent} from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import {RecentPage} from '../../components/navigation/RecentNav'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import useRecent from '../../hooks/useRecent'
import UploadNavAbout from '../upload/UploadNavAbout'
import uploadRoute from '../upload/uploadRoute'
import EntryArchiveNav from './EntryArchiveNav'
import EntryNavItem from './EntryNavAbout'
import entryRoute from './entryRoute'

export default function EntryPage() {
  const {url, fullMatch, index} = useRoute()
  const nextPath = fullMatch[index + 1]?.path
  const tab = nextPath === '' ? 'overview' : nextPath
  const {entry_id, mainfile_path} = useRouteData(entryRoute)
  const {upload_id} = useRouteData(uploadRoute)
  useRecent<RecentPage>('upload', upload_id as string, {
    [entry_id as string]: {
      url: `/uploads/${upload_id}/entries/${entry_id}`,
      id: entry_id as string,
      name: mainfile_path as string,
    },
  })

  return (
    <Page
      fullwidth
      navigation={
        <Nav>
          <div>
            <NavItem
              label='projects'
              component={Link}
              to={url({path: '../../../../uploads'})}
            />
          </div>
          <UploadNavAbout />
          <NavCurrent>
            <EntryNavItem />
            <NavItem
              label='entry overview'
              selected={tab === 'overview'}
              highlighted={tab === 'overview'}
              component={Link}
              to={url({path: ''})}
            />
            <EntryArchiveNav
              label='data'
              expanded={tab !== 'archive' ? false : undefined}
              selected={tab === 'archive'}
            />
            <NavItem label='metadata' />
            <NavItem label='processing logs' />
          </NavCurrent>
        </Nav>
      }
    >
      <Outlet />
    </Page>
  )
}
