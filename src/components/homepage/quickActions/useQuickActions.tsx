import {ReactNode, useCallback, useMemo} from 'react'

import {useNorthTools} from '../../../hooks/useNorthTools'
import {useTools} from '../../../hooks/useTools'
import {
  AddIcon,
  CodeIcon,
  DescriptionOutlinedIcon,
  FileUploadOutlinedIcon,
  PlayArrowOutlinedIcon,
} from '../../misc/icons'
import {useUserStorage} from '../../userStorage/useUserStorage'
import CreateProjectQuickAction from './CreateProjectQuickAction'
import DragDropProjectQuickAction from './DragDropProjectQuickAction'
import ExampleProjectQuickAction from './ExampleProjectQuickAction'
import NorthQuickAction from './NorthQuickAction'
import RunActionQuickAction from './RunActionQuickAction'

const STORAGE_PATH = 'homepage.quickActions'

const DEFAULT_NORTH_TOOL = 'jupyter'

/** Props passed from the descriptor to the card it renders. */
export type QuickActionProps = {
  label: string
  icon: ReactNode
}

export type QuickActionDescriptor = QuickActionProps & {
  id: string
  /** Whether the action is shown by default (before any customization). */
  defaultEnabled: boolean
  /** Whether the action should span two columns. */
  wide?: boolean
  /** Renders the card shown on the homepage. */
  render: (props: QuickActionProps) => ReactNode
}

export type QuickActionItem = {
  descriptor: QuickActionDescriptor
  enabled: boolean
}

type QuickActionSetting = {id: string; enabled: boolean}

export function useQuickActions(): {
  items: QuickActionItem[]
  toggle: (id: string) => void
  reorder: (orderedIds: string[]) => void
} {
  const {data: allTools} = useTools()
  useNorthTools(allTools)
  console.log(allTools)

  const catalog = useMemo<QuickActionDescriptor[]>(() => {
    const fixed: QuickActionDescriptor[] = [
      {
        id: 'create-project',
        label: 'Create Project',
        icon: <AddIcon />,
        defaultEnabled: true,
        render: (props) => <CreateProjectQuickAction {...props} />,
      },
      {
        id: 'drag-drop',
        label: 'Drag & Drop to Start a Project',
        icon: <FileUploadOutlinedIcon />,
        defaultEnabled: true,
        wide: true,
        render: (props) => <DragDropProjectQuickAction {...props} />,
      },
      {
        id: 'example-project',
        label: 'Add Example Project',
        icon: <DescriptionOutlinedIcon />,
        defaultEnabled: true,
        render: (props) => <ExampleProjectQuickAction {...props} />,
      },
      {
        id: 'run-action',
        label: 'Run Action',
        icon: <PlayArrowOutlinedIcon />,
        defaultEnabled: true,
        render: (props) => <RunActionQuickAction {...props} />,
      },
    ]

    const north: QuickActionDescriptor[] = Object.values(allTools ?? {}).map(
      (tool) => ({
        id: `north:${tool.name}`,
        label: `Open ${tool.display_name || tool.title || tool.name}`,
        icon: tool.icon ? <img src={tool.icon} alt='' /> : <CodeIcon />,
        defaultEnabled: tool.name === DEFAULT_NORTH_TOOL,
        render: (props) => <NorthQuickAction toolName={tool.name} {...props} />,
      }),
    )

    return [...fixed, ...north]
  }, [allTools])

  const [stored, setStored] = useUserStorage<QuickActionSetting[]>(STORAGE_PATH)

  const items = useMemo<QuickActionItem[]>(() => {
    const byId = new Map(catalog.map((d) => [d.id, d]))
    const settings = stored ?? []
    const storedIds = new Set(settings.map((s) => s.id))
    const result: QuickActionItem[] = []

    for (const setting of settings) {
      const descriptor = byId.get(setting.id)
      if (descriptor) {
        result.push({descriptor, enabled: setting.enabled})
      }
    }
    for (const descriptor of catalog) {
      if (!storedIds.has(descriptor.id)) {
        result.push({descriptor, enabled: descriptor.defaultEnabled})
      }
    }
    return result
  }, [catalog, stored])

  const updateSettings = useCallback(
    (updatedItems: QuickActionItem[]) => {
      setStored(
        updatedItems.map((item) => ({
          id: item.descriptor.id,
          enabled: item.enabled,
        })),
      )
    },
    [setStored],
  )

  const toggle = useCallback(
    (id: string) => {
      updateSettings(
        items.map((item) =>
          item.descriptor.id === id ? {...item, enabled: !item.enabled} : item,
        ),
      )
    },
    [items, updateSettings],
  )

  const reorder = useCallback(
    (orderedIds: string[]) => {
      const byId = new Map(items.map((item) => [item.descriptor.id, item]))
      updateSettings(
        orderedIds
          .map((id) => byId.get(id))
          .filter((item): item is QuickActionItem => Boolean(item)),
      )
    },
    [items, updateSettings],
  )

  return {items, toggle, reorder}
}
