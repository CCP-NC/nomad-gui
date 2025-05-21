import {Skeleton} from '@mui/material'

import {MDefRequest, MSectionRequest} from '../../models/graphRequestModels'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import HDF5FileViewer from '../fileviewer/HDF5FileViewer'
import {LayoutItem} from '../layout/Layout'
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
  const {value, loading} = useArchiveProperty<HDFMSectionRequest>(path)
  const elementNames = value?.m_def?.quantities?.map((val) => val.name)

  if (loading) {
    return <Skeleton width={'100%'} />
  }

  if (elementNames && elementNames.length >= 1) {
    const name = elementNames[0]
    const element = value?.[name] as string
    if (element) {
      const parts = element.replace('/uploads/', '').split('/')
      const upload_id = parts[0]
      const source = parts[1]
      const fileWithHash = parts[2].split('#')
      const file =
        fileWithHash.length > 1
          ? fileWithHash.slice(0, -1).join('#') // join everything before the last "#"
          : fileWithHash[0]

      return (
        <HDF5FileViewer
          key={element}
          upload_id={upload_id}
          file={file}
          source={source}
          initialPath={'/data/hdf5'}
        />
      )
    }
  }
}
