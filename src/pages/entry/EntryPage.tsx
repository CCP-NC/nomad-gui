import {Divider} from '@mui/material'

import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import UploadNavItem from '../upload/UploadNavItem'
import EntryArchiveNav from './EntryArchiveNav'
import EntryNavItem from './EntryNavItem'

export default function EntryPage() {
  const {url, fullMatch, index} = useRoute()
  const nextPath = fullMatch[index + 1]?.path
  const tab = nextPath === '' ? 'overview' : nextPath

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
