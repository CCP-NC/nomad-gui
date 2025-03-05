import RepeatedSubSectionIcon from '@mui/icons-material/DataArray'
import SectionIcon from '@mui/icons-material/DataObjectOutlined'
import QuantityIcon from '@mui/icons-material/LooksOneOutlined'
import UnknownIcon from '@mui/icons-material/QuestionMark'
import {useCallback, useEffect} from 'react'

import useArchive from '../../components/archive/useArchive'
import TreeNav, {TreeNavProps} from '../../components/navigation/TreeNav'
import {UseDataForRouteParams} from '../../components/routing/useDataForRoute'
import useRoute from '../../components/routing/useRoute'
import useRender from '../../hooks/useRender'
import {Section} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {assert} from '../../utils/utils'
import {
  archiveRequest,
  mDefRequest,
  useEntryDataForRouteParams,
} from './entryRoute'

export type EntryArchiveNavProps = Pick<
  TreeNavProps,
  'getChildProps' | 'label' | 'expanded' | 'selected' | 'defaultExpanded'
>

function filterChildKeys(data: JSONObject, key: string) {
  const sectionDef = data.m_def as Section
  assert(
    sectionDef !== undefined,
    'The section definition is missing in the API data.',
  )
  return sectionDef.all_sub_sections[key] !== undefined
}

function expandable(data: JSONObject) {
  const sectionDef = data?.m_def as Section
  if (sectionDef === undefined) {
    return false
  }
  return (
    Object.keys(data).filter(
      (key) =>
        !key.startsWith('m_') && sectionDef.all_sub_sections[key] !== undefined,
    ).length > 0
  )
}

export default function EntryArchiveNav({
  ...treeNavProps
}: EntryArchiveNavProps) {
  const {fullMatch, index} = useRoute()
  const highlighted =
    fullMatch.length === index + 2 && fullMatch[index + 1]?.path === 'archive'

  const archive = useArchive()
  const rerender = useRender()

  useEffect(() => {
    return archive.registerChangeListener(rerender)
  }, [archive, rerender])

  const request = useCallback((path: string) => {
    const request: JSONObject = {m_def: mDefRequest}
    let current = request
    for (const key of path.split('/').slice(1)) {
      current[key] = {m_def: mDefRequest}
      current = current[key]
    }
    Object.assign(current, archiveRequest)
    const result = {archive: request}
    return result
  }, [])

  const response = useCallback(
    (response: JSONObject, path: string) => {
      path = path.replace(/^archive\/?/, '')
      return archive.getValue(path) as JSONObject
    },
    [archive],
  )

  const useDataForRouteParams = useEntryDataForRouteParams((error) => {
    // eslint-disable-next-line no-console
    console.error('Error while fetching nav data :', error)
  }) as Partial<UseDataForRouteParams>

  const getChildProps = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    (data: JSONObject, key: string, path: string) => {
      const sectionDef = data.m_def as Section
      const property = sectionDef.all_properties[key] || {}

      const isQuantity = property.m_def === 'Quantity'
      const isSubSection = property.m_def === 'SubSection' && !property.repeats
      const isUnknown = property.m_def === undefined
      const isRepeatingSubSection =
        property.m_def === 'SubSection' && property.repeats

      let icon
      if (isQuantity) {
        icon = <QuantityIcon />
      } else if (isSubSection) {
        icon = <SectionIcon />
      } else if (isRepeatingSubSection) {
        icon = <RepeatedSubSectionIcon />
      } else if (isUnknown) {
        icon = <UnknownIcon />
      } else {
        throw new Error('Impossible state.')
      }

      const sharedProps = {
        variant: 'treeNode',
        icon,
        alignWithExpandIcons: true,
      }

      if (isQuantity || isUnknown) {
        return {
          ...sharedProps,
          expandable: false,
          disabled: isUnknown,
        } as TreeNavProps
      }

      if (isSubSection) {
        return {
          ...sharedProps,
          getChildProps,
          filterChildKeys,
          expandable,
        } as TreeNavProps
      }

      if (isRepeatingSubSection) {
        return {
          ...sharedProps,
          expandable: true,
          selectable: false,
          getChildProps: (data: JSONObject, key: string, path: string) =>
            ({
              ...sharedProps,
              getChildProps,
              filterChildKeys,
              expandable,
              icon: <SectionIcon />,
              label: key,
              path: `${path}[${key}]`,
            } as TreeNavProps),
        } as TreeNavProps
      }

      throw new Error('Impossible state.')
    },
    [],
  )

  return (
    <TreeNav
      highlighted={treeNavProps.selected && highlighted}
      path='archive'
      variant='menuItem'
      icon={undefined}
      request={request}
      response={response}
      useDataForRouteParams={useDataForRouteParams}
      expandable={expandable}
      getChildProps={getChildProps}
      filterChildKeys={filterChildKeys}
      {...treeNavProps}
    />
  )
}
