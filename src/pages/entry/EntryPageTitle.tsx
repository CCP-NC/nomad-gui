import GoToIcon from '@mui/icons-material/ChevronRight'
import {
  Box,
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
import useSelect from '../../components/navigation/useSelect'
import {PageTitle, PageTitleProps} from '../../components/page/Page'
import usePage from '../../components/page/usePage'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import useViewWriteAbilities from '../../hooks/useViewWriteAbilities'
import entryRoute from './entryRoute'
import useEntryRouteData from './useEntryRouteData'

export default function EntryPageTitle(props: PageTitleProps) {
  const {isScrolled} = usePage()
  const {url, navigate} = useRoute()
  const {isPage} = useSelect()
  const {canWrite} = useViewWriteAbilities()
  const {upload_id, mainfile_path} = useEntryRouteData()
  const {preview} = useSearch(entryRoute)
  const [layout, setLayout] = useState('Default')

  const handleChangeLayout = (event: SelectChangeEvent) => {
    setLayout(event.target.value)
  }

  const handlePreviewChange = useCallback(() => {
    navigate({searchUpdates: {preview: preview ? undefined : true}})
  }, [navigate, preview])

  const editable = canWrite && isPage

  const actions = (
    <Box display='flex' alignItems='center' flexDirection='row' gap={1}>
      <FormControl size='small' sx={{m: 1, minWidth: 120}}>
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
      </FormControl>
      {editable && (
        <FormGroup>
          <FormControlLabel
            control={
              <Checkbox checked={!!preview} onChange={handlePreviewChange} />
            }
            label='Preview'
          />
        </FormGroup>
      )}
      {editable && <EditStatus />}
      <Button
        variant='contained'
        component={Link}
        to={url({
          path: `/uploads/${upload_id}/files/${mainfile_path}`,
        })}
        endIcon={<GoToIcon />}
      >
        Go to File
      </Button>
    </Box>
  )

  return (
    <PageTitle
      title='Entry overview'
      sx={{
        position: 'sticky',
        top: 0,
        marginTop: -1,
        marginX: -2,
        paddingX: 2,
        paddingY: 0,
        background: (theme) => theme.palette.background.default,
        zIndex: (theme) => theme.zIndex.appBar,
        ...(isScrolled
          ? {
              borderBottom: '1px solid',
              borderColor: (theme) => theme.palette.divider,
            }
          : {}),
      }}
      actions={actions}
      {...props}
    />
  )
}
