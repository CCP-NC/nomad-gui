import {Button} from '@mui/material'
import {Link} from '@tanstack/react-router'

import EditRedo from '../../components/archive/EditRedo'
import EditSave from '../../components/archive/EditSave'
import EditUndo from '../../components/archive/EditUndo'
import PreviewButton from '../../components/archive/PreviewButton'
import {GoToIcon} from '../../components/misc/icons'
import {PageTitle, PageTitleProps} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import EntryLayoutSelector from './EntryLayoutSelector'

export default function EntryPageTitle(
  props: PageTitleProps & {
    writable: boolean
    projectId: string
    mainfile: string
  },
) {
  const mainfileUrl = `/projects/${props.projectId}/files/${props.mainfile}`

  return (
    <TableActions
      title={<PageTitle title='Entry overview' sx={{mt: 0, mb: 0}} />}
      secondaryActions={
        <>
          <EntryLayoutSelector />
          {props.writable && (
            <>
              <PreviewButton />
              <EditUndo />
              <EditRedo />
              <EditSave />
            </>
          )}
          <Button
            variant='contained'
            component={Link}
            to={mainfileUrl}
            endIcon={<GoToIcon />}
          >
            Go to File
          </Button>
        </>
      }
      {...props}
    />
  )
}
