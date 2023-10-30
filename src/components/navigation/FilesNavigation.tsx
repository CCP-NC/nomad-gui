import {NomadTreeNavigation, TreeData} from './TreeNavigation'
import {useMemo} from 'react'
import {cleanData} from './utils'
import {SxProps} from '../../utils/types'
import {uploadRoute} from '../../pages/upload'
import {useTreeNavigation} from '../../hooks/useTreeNavigation'
import RenderTreeItems from './RenderTreeItems'
import {UploadResponse} from '../../models/responseModels'

export const FilesTree = (props: SxProps) => {
  const {sx = []} = props

  const initialRequest = useMemo<TreeData<string | number>>(() => {
    return {
      files: {
        m_request: {
          directive: 'plain',
          depth: 2,
        },
      },
    }
  }, [])

  const {data, handleNavigate, handleToggle} = useTreeNavigation(
    initialRequest,
    uploadRoute,
  )

  const treeData = cleanData(
    (data as UploadResponse)?.files as TreeData<string | number>,
    ['upload_id', 'm_is', 'm_response'],
  )

  return (
    <NomadTreeNavigation
      onNavigate={handleNavigate}
      onToggle={handleToggle}
      title='Files'
      sx={[...(Array.isArray(sx) ? sx : [sx])]}
    >
      <RenderTreeItems item={treeData} />
    </NomadTreeNavigation>
  )
}
