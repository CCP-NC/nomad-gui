import {Skeleton} from '@mui/material'

import {MDefRequest, MSectionRequest} from '../../models/graphRequestModels'
import useEntry from '../../pages/entry/EntryContext'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import HDF5FileViewer from '../fileviewer/HDF5FileViewer'
import {LayoutItem} from '../layout/Layout'
import NoData from './NoData'
import {AbstractProperty} from './PropertyEditor'

export type HDF5 = AbstractProperty & {
  type: 'hdf5'
}

type HDFMSectionRequest = Omit<MSectionRequest, 'm_def'> & {
  m_def: MDefRequest & {
    quantities: {
      name: string
    }[]
  }
}
export default function HDF5Editor({layout}: {layout: LayoutItem}) {
  const hdf5 = layout as HDF5
  const {property} = hdf5
  const path = useSubSectionPath(property)
  const {value: filePath, loading} =
    useArchiveProperty<HDFMSectionRequest>(path)
  const {index} = useEntry()

  if (loading) return <Skeleton width={'100%'} variant='rectangular' />
  if (!filePath) return <NoData />

  const projectId = index.upload_id
  const source = 'raw'
  const initialPath = '/'

  return (
    <HDF5FileViewer
      projectId={projectId as string}
      file={filePath as unknown as string}
      source={source}
      initialPath={initialPath}
    />
  )
}
