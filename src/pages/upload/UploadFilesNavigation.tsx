import DirectoryIcon from '@mui/icons-material/FolderOutlined'
import FileIcon from '@mui/icons-material/InsertDriveFileOutlined'
import {TextField} from '@mui/material'

import {
  TreeNavigation,
  TreeNavigationProps,
} from '../../components/navigation/TreeNavigation'
import useRouteData from '../../components/routing/useRouteData'
import {UploadRequest} from '../../models/requestModels'
import {
  DirectoryResponse,
  FileResponse,
  UploadResponse,
} from '../../models/responseModels'

function cmpFiles(data: DirectoryResponse, a: string, b: string) {
  const dataA = data[a] as DirectoryResponse | FileResponse
  const dataB = data[b] as DirectoryResponse | FileResponse
  if (dataA.m_is === 'Directory' && dataB.m_is === 'File') {
    return -1
  }
  if (dataA.m_is === 'File' && dataB.m_is === 'Directory') {
    return 1
  }
  return a.localeCompare(b)
}

export default function UploadFilesNavigation(
  treeNavigationProps: Pick<
    TreeNavigationProps<DirectoryResponse | FileResponse>,
    'navMenuItemProps'
  >,
) {
  const uploadData = useRouteData<UploadRequest, UploadResponse>()
  return (
    <>
      <TextField
        sx={{px: 0.5, mt: 0.5}}
        fullWidth
        size='small'
        label='Go to file'
        variant='outlined'
      />
      <TreeNavigation
        initialData={uploadData.files || {}}
        request={{'*': '*'}}
        expandable={(item) => item.m_is === 'Directory'}
        navMenuItemProps={(item) => {
          if (item.m_is === 'Directory') {
            return {
              icon: <DirectoryIcon />,
            }
          } else {
            return {
              icon: <FileIcon />,
            }
          }
        }}
        cmpItems={cmpFiles}
        path='files'
        {...treeNavigationProps}
      />
    </>
  )
}
