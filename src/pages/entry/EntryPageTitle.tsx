import {
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
} from '@mui/material'
import {useCallback, useState} from 'react'

import EditStatus from '../../components/archive/EditStatus'
import {GoToIcon} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import {PageTitle, PageTitleProps} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import {TableActions} from '../../components/table/TableActions'
import useViewWriteAbilities from '../../hooks/useViewWriteAbilities'
import useEntry from './EntryContext'
import entryRoute from './entryRoute'

export default function EntryPageTitle(props: PageTitleProps) {
  const {url, navigate} = useRoute()
  const {isPage} = useSelect()
  const {canWrite} = useViewWriteAbilities()
  const {index} = useEntry()
  const {preview} = useSearch(entryRoute)
  const [layout, setLayout] = useState('Default')

  const handleChangeLayout = (event: SelectChangeEvent) => {
    setLayout(event.target.value)
  }

  const handlePreviewChange = useCallback(() => {
    navigate({searchUpdates: {preview: preview ? undefined : true}})
  }, [navigate, preview])

  const editable = canWrite && isPage
  const mainfileUrl = url({
    path: `/uploads/${index.upload_id}/files/${index.mainfile}`,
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
    actions.push(
      <FormGroup key='preview'>
        <FormControlLabel
          control={
            <Checkbox checked={!!preview} onChange={handlePreviewChange} />
          }
          label='Preview'
        />
      </FormGroup>,
    )
    actions.push(<EditStatus />)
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
