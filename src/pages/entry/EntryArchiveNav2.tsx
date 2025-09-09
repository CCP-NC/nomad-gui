import {useCallback} from 'react'

import NavItem from '../../components/navigation/NavItem'
import {TreeNavProps} from '../../components/navigation/TreeNav'
import useRoute from '../../components/routing/useRoute'

export type EntryArchiveNavProps = Pick<
  TreeNavProps,
  'getChildProps' | 'label' | 'expanded' | 'selected' | 'defaultExpanded'
>

export default function EntryArchiveNav({
  ...treeNavProps
}: EntryArchiveNavProps) {
  const {navigate} = useRoute()
  const depth = 0

  const handleSelect = useCallback(() => {
    navigate({path: 'archive', search: {}})
  }, [navigate])

  return (
    <NavItem
      expanded={false}
      selected={treeNavProps.selected}
      highlighted={treeNavProps.selected}
      onSelect={handleSelect}
      expandable={true}
      label={'archive'}
      sx={{
        '&>.NavItem-button': {
          paddingLeft: depth === 0 ? undefined : (depth - 1) * 2,
        },
        '&.NavItem-root': {
          position: 'relative',
        },
        ...(depth > 0 && {
          '&>.NavItem-content::before': {
            content: '""',
            position: 'absolute',
            top: 42,
            bottom: -4,
            left: 16 + depth * 16,
            borderLeftWidth: 1,
            borderLeftStyle: 'solid',
            borderLeftColor: 'divider',
          },
        }),
      }}
    />
  )
}
