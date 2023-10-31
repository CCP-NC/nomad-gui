import {
  NomadTreeNavigation,
  TreeData,
} from '../../components/tree/TreeNavigation'
import {useMemo} from 'react'
import {entryRoute} from './entry'
import RenderTreeItems from '../../components/tree/RenderTreeItems'
import {SxProps} from '../../utils/types'
import {useTreeNavigation} from '../../components/tree/useTreeNavigation'
import {EntryRequest} from '../../models/requestModels'
import {EntryResponse} from '../../models/responseModels'

export const ArchiveTree = (props: SxProps) => {
  const {sx = []} = props

  const initialRequest = useMemo<EntryRequest>(() => {
    return {
      archive: {
        m_request: {
          directive: 'plain',
          depth: 2,
        },
      },
    }
  }, [])

  const {data, setRequestOnNavigate, setRequestOnToggle} = useTreeNavigation(
    initialRequest,
    entryRoute,
  )

  return (
    <NomadTreeNavigation
      onNavigate={setRequestOnNavigate}
      onToggle={setRequestOnToggle}
      title='Archive'
      sx={[...(Array.isArray(sx) ? sx : [sx])]}
    >
      <RenderTreeItems
        item={(data as EntryResponse)?.archive as TreeData<string | number>}
        // index={'archive'}
      />
    </NomadTreeNavigation>
  )
}
