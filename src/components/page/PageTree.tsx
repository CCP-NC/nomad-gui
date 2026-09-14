import {Box, BoxProps, Theme, styled} from '@mui/material'
import {
  SimpleTreeView,
  TreeItem,
  TreeItemProps,
  treeItemClasses,
} from '@mui/x-tree-view'
import {Link, useLocation} from '@tanstack/react-router'
import {
  Children,
  ComponentProps,
  ReactNode,
  forwardRef,
  isValidElement,
  useCallback,
  useMemo,
} from 'react'

// Custom styled TreeItem with link support. Every row is highlighted the same
// way as a row of the main menu: a rounded rectangle inset from the edges of
// the tree, with the item of the current page named in bold and in the primary
// color.
const StyledTreeItem = styled(TreeItem)(({theme}) => ({
  [`& .${treeItemClasses.content}`]: {
    borderRadius: 8,
    minHeight: 46,
    // The highlight is inset from the tree, so the row is no longer as wide as
    // the tree itself
    width: 'auto',
    margin: theme.spacing(0, 1),
    padding: theme.spacing(0, 0),
    // Keyboard focus alone does not mark a row: only the current page is
    // highlighted. The current page keeps its own highlight while focused.
    '&[data-focused]:not([data-selected])': {
      backgroundColor: 'transparent',
    },
    // The state of an item is carried by data attributes rather than by
    // classes. The highlight itself is the default one of a selected item,
    // which is already the one a row of the main menu gets.
    '&[data-selected]': {
      color: theme.palette.primary.main,
      [`& .${treeItemClasses.label}`]: {
        fontWeight: theme.typography.fontWeightBold,
        // The icons of the label carry their own color, which gives way to the
        // one of the active row
        '& *': {
          color: 'inherit',
        },
      },
    },
  },
  [`& .${treeItemClasses.iconContainer}`]: {
    marginRight: theme.spacing(0.5),
  },
  [`& .${treeItemClasses.label}`]: {
    // Titillium Web does not have the default weight 500
    fontWeight: theme.typography.fontWeightRegular,
  },
  // Sub items are indented by the same step as the sub items of the main menu,
  // without a guide line of their own
  [`& .${treeItemClasses.groupTransition}`]: {
    marginLeft: theme.spacing(1.5),
  },
}))

export type PageTreeItemProps = {
  /** Unique identifier for the tree item */
  itemId: string
  /** The address to navigate to when clicked */
  href?: string
  /** Label text displayed on the tree item */
  label: string
  /** Optional icon displayed before the label */
  icon?: ReactNode
  /** Optional icon displayed at the end of the label */
  endIcon?: ReactNode
  /** Child tree items */
  children?: ReactNode
  /** Whether the item is disabled */
  disabled?: boolean
} & Omit<TreeItemProps, 'itemId' | 'label'>

/**
 * A link-enabled wrapper component for TreeItem label
 */
const TreeItemLabel = forwardRef<
  HTMLAnchorElement,
  {
    href?: string
    icon?: ReactNode
    label: string
    endIcon?: ReactNode
  }
>(function TreeItemLabel({href, icon, label, endIcon}, ref) {
  const content = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        py: 0.25,
        width: '100%',
      }}
    >
      {icon && (
        <Box
          component='span'
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: 'action.active',
            '& svg': {fontSize: '1.25rem'},
          }}
        >
          {icon}
        </Box>
      )}
      <Box component='span' sx={{flexGrow: 1}}>
        {label}
      </Box>
      {endIcon && (
        <Box
          component='span'
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: 'action.active',
            '& svg': {fontSize: '1rem'},
          }}
        >
          {endIcon}
        </Box>
      )}
    </Box>
  )

  if (href) {
    return (
      <Box
        component={Link}
        to={href}
        ref={ref}
        sx={{
          textDecoration: 'none',
          color: 'inherit',
          display: 'block',
          width: '100%',
        }}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        {content}
      </Box>
    )
  }

  return content
})

/**
 * A single tree item to be used within PageTree.
 * Supports TanStack router navigation via the `href` prop.
 */
export function PageTreeItem({
  itemId,
  href,
  label,
  icon,
  endIcon,
  children,
  disabled,
  ...treeItemProps
}: PageTreeItemProps) {
  return (
    <StyledTreeItem
      itemId={itemId}
      label={
        <TreeItemLabel
          href={href}
          icon={icon}
          label={label}
          endIcon={endIcon}
        />
      }
      disabled={disabled}
      {...treeItemProps}
    >
      {children}
    </StyledTreeItem>
  )
}

/**
 * Recursively collects all hrefs from PageTreeItem children
 */
function collectHrefs(children: ReactNode, hrefs: Map<string, string>): void {
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === PageTreeItem) {
      const props = child.props as PageTreeItemProps
      if (props.href) {
        hrefs.set(props.itemId, props.href)
      }
      if (props.children) {
        collectHrefs(props.children, hrefs)
      }
    }
  })
}

/**
 * Recursively collects parent item IDs for a given item
 */
function collectParentIds(
  children: ReactNode,
  targetId: string,
  currentPath: string[] = [],
): string[] | null {
  let result: string[] | null = null
  Children.forEach(children, (child) => {
    if (result) return
    if (isValidElement(child) && child.type === PageTreeItem) {
      const props = child.props as PageTreeItemProps
      if (props.itemId === targetId) {
        result = currentPath
      } else if (props.children) {
        result = collectParentIds(props.children, targetId, [
          ...currentPath,
          props.itemId,
        ])
      }
    }
  })
  return result
}

export type PageTreeProps = {
  /** PageTreeItem components */
  children: ReactNode
  /** Width of the tree container */
  width?: number | string
  /** Additional props for the container Box */
  containerProps?: BoxProps
  /** Whether to show expand/collapse icons */
  showExpandIcons?: boolean
  /** Default expanded item IDs (uncontrolled) */
  defaultExpandedItems?: string[]
  /** Controlled expanded item IDs */
  expandedItems?: string[]
  /** Callback when expanded items change */
  onExpandedItemsChange?: (
    event: React.SyntheticEvent,
    itemIds: string[],
  ) => void
  /** Whether to auto-expand parent items when navigating */
  autoExpandOnNavigation?: boolean
} & Omit<
  ComponentProps<typeof SimpleTreeView>,
  | 'children'
  | 'selectedItems'
  | 'onSelectedItemsChange'
  | 'defaultExpandedItems'
  | 'expandedItems'
  | 'onExpandedItemsChange'
>

/**
 * A tree navigation component for pages using MUI TreeView.
 * Compose with PageTreeItem components as children.
 * The active item is determined by matching the current URL path against item hrefs.
 *
 * @example
 * ```tsx
 * <PageTree>
 *   <PageTreeItem itemId="overview" href="/project" label="Overview" icon={<HomeIcon />} />
 *   <PageTreeItem itemId="settings" label="Settings" icon={<SettingsIcon />}>
 *     <PageTreeItem itemId="general" href="/project/settings/general" label="General" />
 *     <PageTreeItem itemId="advanced" href="/project/settings/advanced" label="Advanced" />
 *   </PageTreeItem>
 * </PageTree>
 * ```
 */
export default function PageTree({
  children,
  width = '100%',
  containerProps,
  showExpandIcons = true,
  defaultExpandedItems,
  expandedItems: controlledExpandedItems,
  onExpandedItemsChange,
  autoExpandOnNavigation = true,
  ...treeViewProps
}: PageTreeProps) {
  const location = useLocation()
  const pathname = location.pathname

  // Collect all hrefs from children
  const itemHrefs = useMemo(() => {
    const hrefs = new Map<string, string>()
    collectHrefs(children, hrefs)
    return hrefs
  }, [children])

  // Determine selected item by matching current pathname against item hrefs
  const selectedItemId = useMemo(() => {
    // First, check for exact match
    for (const [itemId, href] of itemHrefs) {
      if (pathname === href) {
        return itemId
      }
    }

    // Otherwise, find the best prefix match (longest matching href wins)
    let bestItemId: string | null = null
    let bestLength = 0
    for (const [itemId, href] of itemHrefs) {
      if (pathname.startsWith(href) && href.length > bestLength) {
        bestItemId = itemId
        bestLength = href.length
      }
    }
    return bestItemId
  }, [itemHrefs, pathname])

  // Calculate which items should be auto-expanded based on selection
  const autoExpandedItems = useMemo(() => {
    if (!autoExpandOnNavigation || !selectedItemId) return []
    const parentIds = collectParentIds(children, selectedItemId)
    return parentIds || []
  }, [children, selectedItemId, autoExpandOnNavigation])

  // Merge auto-expanded items with controlled/default expanded items
  const effectiveExpandedItems = useMemo(() => {
    if (controlledExpandedItems !== undefined) {
      return [...new Set([...controlledExpandedItems, ...autoExpandedItems])]
    }
    if (defaultExpandedItems !== undefined) {
      return [...new Set([...defaultExpandedItems, ...autoExpandedItems])]
    }
    return autoExpandedItems
  }, [controlledExpandedItems, defaultExpandedItems, autoExpandedItems])

  const handleExpandedItemsChange = useCallback(
    (event: React.SyntheticEvent | null, itemIds: string[]) => {
      if (event) {
        onExpandedItemsChange?.(event, itemIds)
      }
    },
    [onExpandedItemsChange],
  )

  return (
    <Box
      sx={(theme: Theme) => ({
        width,
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: theme.spacing(1),
        ...containerProps?.sx,
      })}
      {...containerProps}
    >
      <SimpleTreeView
        selectedItems={selectedItemId}
        expandedItems={
          controlledExpandedItems !== undefined
            ? effectiveExpandedItems
            : undefined
        }
        defaultExpandedItems={
          controlledExpandedItems === undefined
            ? effectiveExpandedItems
            : undefined
        }
        onExpandedItemsChange={handleExpandedItemsChange}
        slots={
          showExpandIcons
            ? undefined
            : {
                collapseIcon: () => null,
                expandIcon: () => null,
              }
        }
        sx={{
          py: 1,
        }}
        {...treeViewProps}
      >
        {children}
      </SimpleTreeView>
    </Box>
  )
}
