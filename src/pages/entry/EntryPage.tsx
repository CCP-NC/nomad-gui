import {Divider} from '@mui/material'

import NavItem from '../../components/navigation/NavItem'
import {RecentPage} from '../../components/navigation/RecentNav'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import useRecent from '../../hooks/useRecent'
import UploadNavItem from '../upload/UploadNavItem'
import uploadRoute from '../upload/uploadRoute'
import EntryArchiveNav from './EntryArchiveNav'
import EntryNavItem from './EntryNavItem'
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
        <>
          <NavItem
            label='projects'
            component={Link}
            to={url({path: '../../../../uploads'})}
            sx={{marginBottom: 0.5}}
          />
          <Divider />
          <UploadNavItem />
          <Divider />
          <EntryNavItem />
          <NavItem
            label='overview'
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
        </>
      }
    >
      <Outlet />
    </Page>
  )
}
