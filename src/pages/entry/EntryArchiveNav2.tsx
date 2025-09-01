import TreeNav, {TreeNavProps} from '../../components/navigation/TreeNav'

export type EntryArchiveNavProps = Pick<
  TreeNavProps,
  'getChildProps' | 'label' | 'expanded' | 'selected' | 'defaultExpanded'
>

export default function EntryArchiveNav({
  ...treeNavProps
}: EntryArchiveNavProps) {
  return (
    <TreeNav
      highlighted={treeNavProps.selected}
      path='archive'
      variant='menuItem'
      icon={undefined}
      expandable={false}
      {...treeNavProps}
    />
  )
}
