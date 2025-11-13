import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
} from '@mui/material'
import {useState} from 'react'

import EditRedo from '../../components/archive/EditRedo'
import EditSave from '../../components/archive/EditSave'
import EditUndo from '../../components/archive/EditUndo'
import PreviewButton from '../../components/archive/PreviewButton'
import {GoToIcon} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PageTitle, PageTitleProps} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import {TableActions} from '../../components/table/TableActions'
import usePermissions from '../../hooks/usePermissions'
import useEntry from './EntryContext'

export default function EntryPageTitle(props: PageTitleProps) {
  const {url} = useRoute()
  const {isPage} = useSelect()
  const {canWrite} = usePermissions()
  const {
    index: {upload_id: projectId, mainfile},
  } = useEntry()
  const [layout, setLayout] = useState('Default')

  const handleChangeLayout = (event: SelectChangeEvent) => {
    setLayout(event.target.value)
  }

  const editable = canWrite && isPage
  const mainfileUrl = url({
    path: `/projects/${projectId}/files/${mainfile}`,
  })

  const actions = [
    <FormControl key='layout' size='small' sx={{m: 1, minWidth: 120}}>
      <InputLabel id='select-layout-label'>Layout</InputLabel>
      <Select
        labelId='select-layout-label'
        id='demo-simple-select-helper'
        value={layout}
        label='Layout'
        onChange={handleChangeLayout}
      >
        <MenuItem value={'Default'}>Default</MenuItem>
      </Select>
    </FormControl>,
  ]
  if (editable) {
    actions.push(<PreviewButton />)
    actions.push(<EditUndo />)
    actions.push(<EditRedo />)
    actions.push(<EditSave />)
  }
  actions.push(
    <Button
      key='file'
      variant='contained'
      component={Link}
      to={mainfileUrl}
      endIcon={<GoToIcon />}
    >
      Go to File
    </Button>,
  )

  return (
    <TableActions
      title={<PageTitle title='Entry overview' sx={{mt: 0, mb: 0}} />}
      secondaryActions={actions}
      {...props}
    />
  )
}
