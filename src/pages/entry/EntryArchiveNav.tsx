import SectionIcon from '@mui/icons-material/DataObjectOutlined'
// import RepeatedSubSectionItcon from '@mui/icons-material/DataObjectOutlined'
import QuantityIcon from '@mui/icons-material/LooksOneOutlined'
import {useMemo} from 'react'

import TreeNav, {TreeNavProps} from '../../components/navigation/TreeNav'
import useRoute from '../../components/routing/useRoute'
import {Section} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'

export type EntryArchiveNavProps = Pick<
  TreeNavProps,
  'getChildProps' | 'label' | 'expanded' | 'selected'
>

export default function EntryArchiveNav({
  ...treeNavProps
}: EntryArchiveNavProps) {
  const request = useMemo(() => ({'*': '*'} as JSONObject), [])
  const {fullMatch, index} = useRoute()
  const highlighted =
    fullMatch.length === index + 2 && fullMatch[index + 1]?.path === 'archive'

  return (
    <TreeNav
      highlighted={treeNavProps.selected && highlighted}
      path='archive'
      variant='menuItem'
      icon={undefined}
      request={request}
      expandable
      getChildProps={(data, key) => {
        const sectionDef = data.m_def as Section
        const property = sectionDef.all_properties[key]
        return {
          variant: 'treeNode',
          icon:
            property.m_def === 'SubSection' ? (
              <SectionIcon />
            ) : (
              <QuantityIcon />
            ),
          alignWithExpandIcons: true,
          expandable: property.m_def === 'SubSection',
        }
      }}
      {...treeNavProps}
    />
  )
}
