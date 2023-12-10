import {TextField} from '@mui/material'

import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'
import CreateProjectActions from './CreateProjectActions'
import UploadsTable from './UploadsTable'
import UploadsTableFilterMenu from './UploadsTableFilterMenu'

export default function UploadsPage() {
  return (
    <Page
      title='Projects'
      subtitle='You can manage your projects here. A project is a container for your files and data. Projects can be shared with other users.'
      navigation={<NavItem label='projects' selected />}
    >
      <CreateProjectActions sx={{mt: 4, mb: 2}} />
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
