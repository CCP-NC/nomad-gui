import {Skeleton} from '@mui/material'

import {MSectionResponse} from '../../models/graphResponseModels'
import {Section as SectionDefinition} from '../../utils/metainfo'
import SectionValue from '../archive/SectionValue'
import {useArchiveProperty} from '../archive/useArchive'
import useSubSectionPath from '../archive/useSubSectionPath'
import {AbstractItem, LayoutItem} from '../layout/Layout'

export type SubSection = AbstractItem & {
  type: 'sub_section'
  property: string
}

/**
 * Renders all sections in a sub section including actions to modify
 * the sub section. Uses SectionEditor to render each sub section.
 */
export default function SubSectionEditor({layout}: {layout: LayoutItem}) {
  const {property, editable} = layout as SubSection
  const path = useSubSectionPath(property)
  const {value, loading} = useArchiveProperty<MSectionResponse>(path)
  const definition = value?.m_def as SectionDefinition

  // The quantity definition is not available until the data (which holds the
  // m_def) is loaded. This means we cannot create a default component spec here
  // to compute the right skeleton height and have to render with a standard size.
  if (loading) {
    return (
      <Skeleton
        variant='rounded'
        component='div'
        width={'100%'}
        height={'100px'}
      />
    )
  }

  return (
    <SectionValue
      editable={editable}
      definition={definition}
      value={value}
      path={path}
    />
  )
}
