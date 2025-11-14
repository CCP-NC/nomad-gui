import {Button} from '@mui/material'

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
import EntryLayoutSelector from './EntryLayoutSelector'

export default function EntryPageTitle(props: PageTitleProps) {
  const {url} = useRoute()
  const {isPage} = useSelect()
  const {canWrite} = usePermissions()
  const {
    index: {upload_id: projectId, mainfile},
  } = useEntry()

  const editable = canWrite && isPage
  const mainfileUrl = url({
    path: `/projects/${projectId}/files/${mainfile}`,
  })

  return (
    <TableActions
      title={<PageTitle title='Entry overview' sx={{mt: 0, mb: 0}} />}
      secondaryActions={
        <>
          <EntryLayoutSelector />
          {editable && (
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
