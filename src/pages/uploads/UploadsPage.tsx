import {TextField} from '@mui/material'

import Nav, {NavCurrent, NavDivider} from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import RecentNav from '../../components/navigation/RecentNav'
import Page, {PageActions} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import UploadsActions from './UploadsActions'
import UploadsTable from './UploadsTable'
import UploadsTableFilterMenu from './UploadsTableFilterMenu'

export default function UploadsPage() {
  const {url} = useRoute()

  return (
    <Page
      title='Projects'
      subtitle='You can manage your projects here. A project is a container for your files and data. Projects can be shared with other users.'
      navigation={
        <Nav>
          <NavCurrent>
            <NavItem label='projects' selected />
            <NavItem
              label='groups'
              component={Link}
              to={url({path: '../groups'})}
            />
          </NavCurrent>
          <NavDivider />
          <RecentNav
            label='Recently Viewed Uploads'
            scope={'global'}
            storageKey={'uploads'}
          />
        </Nav>
      }
    >
      <PageActions
        leftActions={<UploadsActions />}
        rightActions={
          <TextField
            sx={{width: 400}}
            size='small'
            label='Search or filter projects'
            variant='outlined'
          />
        }
      />
      <UploadsTableFilterMenu />
      <UploadsTable />
    </Page>
  )
}
