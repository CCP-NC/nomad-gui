import {Divider, TextField} from '@mui/material'

import Nav, {NavCurrent} from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import RecentNav from '../../components/navigation/RecentNav'
import Page from '../../components/page/Page'
import UploadsActions from './UploadsActions'
import UploadsTable from './UploadsTable'
import UploadsTableFilterMenu from './UploadsTableFilterMenu'

export default function UploadsPage() {
  return (
    <Page
      title='Projects'
      subtitle='You can manage your projects here. A project is a container for your files and data. Projects can be shared with other users.'
      navigation={
        <Nav>
          <NavCurrent>
            <NavItem label='projects' selected />
          </NavCurrent>
          <Divider />
          <RecentNav
            label='Recently Viewed Uploads'
            scope={'global'}
            storageKey={'uploads'}
          />
        </Nav>
      }
    >
      <UploadsActions sx={{mt: 4, mb: 2}} />
      <TextField
        sx={{mt: 2}}
        fullWidth
        size='small'
        label='Search or filter results'
        variant='outlined'
      />
      <UploadsTableFilterMenu />
      <UploadsTable />
    </Page>
  )
}
