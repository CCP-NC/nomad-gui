import {
  NomadTreeNavigation,
  TreeData,
} from '../../components/tree/TreeNavigation'
import {useMemo} from 'react'
import {cleanData} from '../../components/tree/utils'
import {SxProps} from '../../utils/types'
import {uploadRoute} from './upload'
import {useTreeNavigation} from '../../components/tree/useTreeNavigation'
import RenderTreeItems from '../../components/tree/RenderTreeItems'
import {UploadResponse} from '../../models/responseModels'
import {RouteMatch} from '../../hooks/useRoute'

interface FilesTreeProps extends SxProps {
  routeData: {
    fullMatch: RouteMatch<unknown, unknown, unknown>[]
    index: number
  }
}
export const FilesTree = (props: FilesTreeProps) => {
  const {routeData, sx = []} = props

  const pathToUnfold = useMemo(
    () =>
      routeData.fullMatch
        .slice(routeData.index + 2)
        .map((item) => item.path)
        .join('/'),
    [routeData.fullMatch, routeData.index],
  )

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

  const {data, setRequestOnNavigate, setRequestOnToggle} = useTreeNavigation(
    initialRequest,
    uploadRoute,
  )

  const treeData = cleanData(
    (data as UploadResponse)?.files as TreeData<string | number>,
    ['upload_id', 'm_is', 'm_response'],
  )

  return (
    <NomadTreeNavigation
      onNavigate={setRequestOnNavigate}
      onToggle={setRequestOnToggle}
      title='Files'
      externalPath={pathToUnfold}
      sx={[...(Array.isArray(sx) ? sx : [sx])]}
    >
      <RenderTreeItems
        item={treeData}
        // index={'files'}
      />
    </NomadTreeNavigation>
  )
}
