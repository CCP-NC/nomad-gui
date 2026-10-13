import {Box, Tab, TabProps, Tabs, TabsProps} from '@mui/material'
import {Link, useLocation} from '@tanstack/react-router'
import {Children, ReactElement, ReactNode, isValidElement, useMemo} from 'react'

import PageContainer from './PageContainer'

export type PageTabProps = {
  /** The address to open */
  href: string
  /** Label text displayed on the tab */
  label: string
  /** Optional icon displayed alongside the label */
  icon?: ReactNode
  /** Position of the icon relative to the label */
  iconPosition?: 'start' | 'end' | 'top' | 'bottom'
} & Omit<TabProps, 'value' | 'label' | 'icon' | 'iconPosition'>

/**
 * A single tab item to be used within PageTabs.
 */
export function PageTab({
  href,
  label,
  icon,
  iconPosition = 'start',
  ...tabProps
}: PageTabProps) {
  return (
    <Tab
      label={label}
      icon={icon as ReactElement}
      iconPosition={iconPosition}
      component={Link}
      to={href}
      sx={{minHeight: 48, py: 1}}
      {...tabProps}
      // These tabs navigate to separate routes. Each destination should be
      // reachable with Tab as well as MUI's arrow-key tab navigation.
      tabIndex={0}
    />
  )
}

export type PageTabsProps = {
  /** PageTab components */
  children: ReactNode
  /** Whether tabs should take up the full width */
  variant?: 'standard' | 'scrollable' | 'fullWidth'
} & Omit<TabsProps, 'value' | 'onChange' | 'variant' | 'centered' | 'children'>

/**
 * A controlled horizontal tab container using MUI Tabs.
 * Compose with PageTab components as children.
 * The active tab is determined by matching the current URL path against tab hrefs.
 */
export default function PageTabs({
  children,
  variant = 'scrollable',
  ...tabsProps
}: PageTabsProps) {
  const location = useLocation()
  const pathname = location.pathname

  // Determine active tab by matching current pathname against tab hrefs
  const activeTabIndex = useMemo(() => {
    const tabs = Children.toArray(children).filter(isValidElement)
    const hrefs = tabs.map((tab) => (tab.props as PageTabProps).href)

    // First, check for exact match
    const exactIndex = hrefs.findIndex((href) => pathname === href)
    if (exactIndex !== -1) return exactIndex

    // Otherwise, find the best prefix match (longest matching href wins)
    let bestIndex = 0
    let bestLength = 0
    hrefs.forEach((href, index) => {
      if (pathname.startsWith(href) && href.length > bestLength) {
        bestIndex = index
        bestLength = href.length
      }
    })
    return bestIndex
  }, [children, pathname])

  return (
    <Box
      sx={{
        display: 'flex',
        width: '100%',
      }}
    >
      <PageContainer>
        <Tabs
          value={activeTabIndex}
          variant={variant}
          scrollButtons='auto'
          role='navigation'
          {...tabsProps}
          // Border on Tabs (not the outer Box) so it stops at the content edges;
          // the line above comes from PageHeader
          sx={[
            {borderBottom: 1, borderColor: 'divider'},
            ...(Array.isArray(tabsProps.sx) ? tabsProps.sx : [tabsProps.sx]),
          ]}
        >
          {children}
        </Tabs>
      </PageContainer>
    </Box>
  )
}
