import RepeatedSubSectionIcon from '@mui/icons-material/DataArray'
import SectionIcon from '@mui/icons-material/DataObjectOutlined'
import QuantityIcon from '@mui/icons-material/LooksOneOutlined'
import {useMemo} from 'react'

import TreeNav, {TreeNavProps} from '../../components/navigation/TreeNav'
import useRoute from '../../components/routing/useRoute'
import {Section} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {assert} from '../../utils/utils'

export type EntryArchiveNavProps = Pick<
  TreeNavProps,
  'getChildProps' | 'label' | 'expanded' | 'selected'
>

function getSubSectionChildProps(data: JSONObject, key: string, path: string) {
  assert(Array.isArray(data), 'Repeating sub section data must be an array.')

  return {
    variant: 'treeNode',
    icon: <SectionIcon />,
    alignWithExpandIcons: true,
    expandable: true,
    label: key,
    path: `${path}[${key}]`,
    getChildProps,
  } as TreeNavProps
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function getChildProps(data: JSONObject, key: string, path: string) {
  const sectionDef = data.m_def as Section
  const property = sectionDef.all_properties[key]
  const isQuantity = property.m_def === 'Quantity'
  const isSubSection = property.m_def === 'SubSection' && !property.repeats
  const isRepeatingSubSection =
    property.m_def === 'SubSection' && property.repeats

  let icon
  if (isQuantity) {
    icon = <QuantityIcon />
  } else if (isSubSection) {
    icon = <SectionIcon />
  } else if (isRepeatingSubSection) {
    icon = <RepeatedSubSectionIcon />
  } else {
    throw new Error('Impossible state.')
  }

  if (isQuantity || isSubSection) {
    return {
      variant: 'treeNode',
      icon,
      alignWithExpandIcons: true,
      expandable: isSubSection,
    } as TreeNavProps
  }

  if (isRepeatingSubSection) {
    return {
      variant: 'treeNode',
      icon,
      alignWithExpandIcons: true,
      expandable: true,
      getChildProps: getSubSectionChildProps,
    } as TreeNavProps
  }

  throw new Error('Impossible state.')
}

export default function EntryArchiveNav({
  ...treeNavProps
}: EntryArchiveNavProps) {
  const request = useMemo(() => ({'*': '*'}), [])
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
      getChildProps={getChildProps}
      {...treeNavProps}
    />
  )
}
