import {Link, Redirect} from 'wouter'
import NavMenuItem from '../../components/page/NavMenuItem'
import Page from '../../components/page/Page'
import {useRouteData} from '../../hooks/useData'
import {Outlet, useRoute} from '../../hooks/useRoute'
import {UploadRequest} from '../../models/requestModels'
import {UploadResponse} from '../../models/responseModels'
import UploadFilesNavigation from './UploadFilesNavigation'

export default function UploadPage() {
  const {
    fullMatch,
    index,
    isLeaf,
    params: {uploadId},
    relativePath,
  } = useRoute()
  const {upload_name} = useRouteData<UploadRequest, UploadResponse>()
  const tab = fullMatch[index + 1]?.path || 'files'

  if (isLeaf) {
    return <Redirect to={relativePath('files')} />
  }

  return (
    <Page
      sx={{'& .NomadPage-navigation': {padding: 0, width: '300px'}}}
      navigation={
        <>
          <NavMenuItem
            label='files'
            selected={tab === 'files'}
            expanded={tab === 'files'}
            expandable
            expandIconPosition='end'
            component={Link}
            to={relativePath('files')}
          >
            {tab === 'files' && <UploadFilesNavigation />}
          </NavMenuItem>
          <NavMenuItem
            label='entries'
            selected={tab === 'entries'}
            component={Link}
            to={relativePath('entries')}
          />
        </>
      }
      title={upload_name || uploadId}
      subtitle='This is one of your projects'
    >
      <Outlet />
    </Page>
  )
}
