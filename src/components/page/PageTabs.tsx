import {
  Box,
  ButtonBase,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tab,
  TabProps,
  Tabs,
  TabsProps,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {Link, useLocation} from '@tanstack/react-router'
import {
  Children,
  MouseEvent,
  ReactElement,
  ReactNode,
  isValidElement,
  useMemo,
  useState,
} from 'react'

import {KeyboardArrowDownIcon} from '../misc/icons'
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
  /** Keep view options encoded in the URL when navigating between related tabs. */
  preserveSearch?: boolean
} & Omit<TabProps, 'value' | 'label' | 'icon' | 'iconPosition'>

/**
 * A single tab item to be used within PageTabs.
 */
export function PageTab({
  href,
  label,
  icon,
  iconPosition = 'start',
  preserveSearch = false,
  ...tabProps
}: PageTabProps) {
  return (
    <Tab
      label={label}
      icon={icon as ReactElement}
      iconPosition={iconPosition}
      component={Link}
      to={href}
      search={preserveSearch ? true : undefined}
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
  /** Controls shown beside the tabs, outside the tab list. */
  actions?: ReactNode
  /** Disable mobile dropdown select view on small screens */
  disableMobileSelect?: boolean
} & Omit<TabsProps, 'value' | 'onChange' | 'variant' | 'centered' | 'children'>

/**
 * A controlled horizontal tab container using MUI Tabs.
 * Compose with PageTab components as children.
 * The active tab is determined by matching the current URL path against tab hrefs.
 * On mobile viewports, collapses into a select dropdown matching the mobile mockup.
 */
export default function PageTabs({
  children,
  variant = 'scrollable',
  actions,
  disableMobileSelect = false,
  ...tabsProps
}: PageTabsProps) {
  const location = useLocation()
  const pathname = location.pathname
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null)
  const isMenuOpen = Boolean(menuAnchorEl)

  // Determine active tab by matching current pathname against tab hrefs
  const {activeTabIndex, tabs} = useMemo(() => {
    const tabList = Children.toArray(children).filter(
      (child): child is ReactElement<PageTabProps> => isValidElement(child),
    )
    const hrefs = tabList.map((tab) => tab.props.href)

    // First, check for exact match
    const exactIndex = hrefs.findIndex((href) => pathname === href)
    if (exactIndex !== -1) return {activeTabIndex: exactIndex, tabs: tabList}

    // Otherwise, find the best prefix match (longest matching href wins)
    let bestIndex = 0
    let bestLength = 0
    hrefs.forEach((href, index) => {
      if (pathname.startsWith(href) && href.length > bestLength) {
        bestIndex = index
        bestLength = href.length
      }
    })
    return {activeTabIndex: bestIndex, tabs: tabList}
  }, [children, pathname])

  const activeTab = tabs[activeTabIndex]

  if (isMobile && !disableMobileSelect) {
    return (
      <Box
        component='nav'
        aria-label='Page navigation'
        sx={{
          display: 'flex',
          width: '100%',
        }}
      >
        <PageContainer>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              pb: 0.5,
              width: '100%',
            }}
          >
            <ButtonBase
              onClick={(e: MouseEvent<HTMLButtonElement>) =>
                setMenuAnchorEl(e.currentTarget)
              }
              aria-haspopup='menu'
              aria-expanded={isMenuOpen}
              aria-label={`Current tab: ${activeTab?.props.label ?? ''}`}
              sx={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 2,
                py: 1.25,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                bgcolor: 'transparent',
                '&:hover': {
                  bgcolor: 'action.hover',
                },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: '2px',
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  minWidth: 0,
                  color: 'text.primary',
                }}
              >
                {activeTab?.props.icon && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      color: 'primary.main',
                      '& svg': {fontSize: 22},
                    }}
                  >
                    {activeTab.props.icon}
                  </Box>
                )}
                <Typography
                  sx={{
                    fontWeight: 600,
                    fontSize: '1rem',
                    color: 'inherit',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {activeTab?.props.label}
                </Typography>
              </Box>
              <KeyboardArrowDownIcon sx={{color: 'text.secondary', ml: 1}} />
            </ButtonBase>
            {actions && <Box sx={{flexShrink: 0}}>{actions}</Box>}
            <Menu
              anchorEl={menuAnchorEl}
              open={isMenuOpen}
              onClose={() => setMenuAnchorEl(null)}
              anchorOrigin={{vertical: 'bottom', horizontal: 'left'}}
              transformOrigin={{vertical: 'top', horizontal: 'left'}}
              slotProps={{
                paper: {
                  sx: {
                    width: menuAnchorEl ? menuAnchorEl.clientWidth : undefined,
                    maxWidth: 'calc(100vw - 32px)',
                  },
                },
              }}
            >
              {tabs.map((tab, index) => {
                const {href, label, icon, preserveSearch, disabled} = tab.props
                const isSelected = index === activeTabIndex
                return (
                  <MenuItem
                    key={href}
                    selected={isSelected}
                    disabled={disabled}
                    component={Link}
                    to={href}
                    search={preserveSearch ? true : undefined}
                    onClick={() => setMenuAnchorEl(null)}
                  >
                    {icon && (
                      <ListItemIcon
                        sx={{
                          color: isSelected ? 'primary.main' : 'inherit',
                          minWidth: 36,
                        }}
                      >
                        {icon}
                      </ListItemIcon>
                    )}
                    <ListItemText
                      primary={label}
                      primaryTypographyProps={{
                        fontWeight: isSelected ? 700 : 400,
                        color: isSelected ? 'primary.main' : 'inherit',
                      }}
                    />
                  </MenuItem>
                )
              })}
            </Menu>
          </Box>
        </PageContainer>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        display: 'flex',
        width: '100%',
      }}
    >
      <PageContainer>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Tabs
            value={activeTabIndex}
            variant={variant}
            scrollButtons='auto'
            role='navigation'
            {...tabsProps}
            sx={[
              {flex: 1, minWidth: 0},
              ...(Array.isArray(tabsProps.sx) ? tabsProps.sx : [tabsProps.sx]),
            ]}
          >
            {children}
          </Tabs>
          {actions && <Box sx={{flexShrink: 0, py: 0.5}}>{actions}</Box>}
        </Box>
      </PageContainer>
    </Box>
  )
}
