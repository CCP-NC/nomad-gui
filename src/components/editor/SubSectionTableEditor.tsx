import {Skeleton} from '@mui/material'

import {SubSection as SubSectionDefinition} from '../../utils/metainfo'
import {assert} from '../../utils/utils'
import {useArchiveProperty} from '../archive/useArchive'
import {LayoutItem} from '../layout/Layout'
import {AbstractProperty} from './PropertyEditor'
import useSubSectionPath from './useSubSectionPath'

export type SubSectionTable = AbstractProperty & {
  type: 'table'
}

export default function SubSectionTableEditor({layout}: {layout: LayoutItem}) {
  const quantity = layout as SubSectionTable
  const {property} = quantity

  const path = useSubSectionPath(property)

  const {value, loading} = useArchiveProperty<unknown, SubSectionDefinition>(
    path,
  )

  assert(
    Array.isArray(value),
    'SubSectionTable can only be used on repeating sub sections.',
  )

  // The quantity definition is not available until the data (which holds the
  // m_def) is loaded. This means we cannot create a default component spec here
  // to compute the right skeleton height and have to render with a standard size.
  if (loading) {
    return (
      <Skeleton variant='rounded' component='div' width={'100%'} height={48} />
    )
  }

  return <div>Table {value.length}</div>
}
