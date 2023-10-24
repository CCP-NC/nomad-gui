import {NomadTreeItem, NomadTreeItemChild, TreeData} from './TreeNavigation'
import {memo} from 'react'

interface RenderArchiveItemsProps {
  item: string | number | TreeData<string | number>
  index?: string | number
  parentKeys?: string[]
}
const RenderTreeItems = ({
  item,
  index = '',
  parentKeys = [],
}: RenderArchiveItemsProps) => {
  const nodeId = [...parentKeys, String(index)].join('/')

  if (typeof item === 'object') {
    if (Array.isArray(item)) {
      return (
        <NomadTreeItem
          key={nodeId}
          nodeId={nodeId}
          component={<NomadTreeItemChild labelText={String(index)} />}
        >
          {item.map((subItem, subIndex) => (
            <RenderTreeItems
              key={subIndex}
              item={subItem}
              index={subIndex}
              parentKeys={[...parentKeys, String(index)]}
            />
          ))}
        </NomadTreeItem>
      )
    } else {
      return !!nodeId ? (
        <NomadTreeItem
          key={nodeId}
          nodeId={nodeId}
          component={<NomadTreeItemChild labelText={String(index)} />}
        >
          {Object.entries(item).map(([subKey, subValue]) => (
            <RenderTreeItems
              key={subKey}
              item={subValue}
              index={subKey}
              parentKeys={[...parentKeys, String(index)]}
            />
          ))}
        </NomadTreeItem>
      ) : (
        <>
          {Object.entries(item).map(([subKey, subValue]) => (
            <RenderTreeItems
              key={subKey}
              item={subValue}
              index={subKey}
              parentKeys={String(index) ? [...parentKeys, String(index)] : []}
            />
          ))}
        </>
      )
    }
  } else {
    return (
      <NomadTreeItem
        key={nodeId}
        nodeId={nodeId}
        component={<NomadTreeItemChild labelText={String(index)} />}
      />
    )
  }
}

export default memo(RenderTreeItems)
