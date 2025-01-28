import GoToIcon from '@mui/icons-material/ChevronRight'
import {Box, Button} from '@mui/material'

import EditStatus from '../../components/archive/EditStatus'
import {PageTitle, PageTitleProps} from '../../components/page/Page'
import usePage from '../../components/page/usePage'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {assert} from '../../utils/utils'
import entryRoute from './entryRoute'

export default function EntryPageTitle(props: PageTitleProps) {
  const {url} = useRoute()
  const {
    upload_id,
    mainfile_path,
    archive: rootSectionData,
  } = useRouteData(entryRoute)
  assert(
    rootSectionData !== undefined,
    'An entry should always have a root section',
  )

  const {isScrolled} = usePage()

  const actions = (
    <Box display='flex' alignItems='center' flexDirection='row' gap={1}>
      <EditStatus />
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
      sx={{
        position: 'sticky',
        top: 0,
        marginTop: -1,
        marginX: -2,
        paddingX: 2,
        paddingY: 1,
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
