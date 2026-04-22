import {
  Box,
  Container,
  Drawer,
  Fab,
  Fade,
  generateUtilityClasses,
  useMediaQuery,
} from '@mui/material'
import {styled, useTheme} from '@mui/material/styles'
import {Theme} from '@mui/system'
import {PropsWithChildren, ReactNode, useMemo, useRef, useState} from 'react'
import {useScroll} from 'react-use'

import {SxProps} from '../../utils/types'
import MainMenu from '../app/MainMenu'
import {ArrowUpIcon} from '../misc/icons'
import {SystemNotifications} from '../notifications/SystemNotifications'
import {useSystemNotifications} from '../notifications/useSystemNotifications'
import PageBreadcrumbs from './PageBreadcrumbs'
import usePage, {pageContext} from './usePage'

const classes = generateUtilityClasses('Page', [
  'root',
  'navigationColumn',
  'navigationDrawer',
  'sidebar',
])

function ScrollTop() {
  'use no memo'

  const {isScrolled, scrollRef} = usePage()

  const handleClick = () => {
    if (!scrollRef.current) {
      return
    }
    scrollRef.current.scrollTop = 0
  }

  return (
    <Fade in={isScrolled}>
      <Box
        onClick={handleClick}
        role='presentation'
        sx={{position: 'fixed', bottom: 16, right: 16, zIndex: 1000}}
      >
        <Fab size='small' title='Scroll to top'>
          <ArrowUpIcon sx={{color: 'black'}} />
        </Fab>
      </Box>
    </Fade>
  )
}

function PageScrollableContent({
  fullHeight,
  children,
  footer,
  maxWidth,
}: {
  fullHeight?: boolean
  maxWidth?: string | number
  footer?: React.ReactNode
  disablePadding?: boolean
} & PropsWithChildren) {
  const scrollRef = useRef<HTMLElement>(null)
  const {y} = useScroll(scrollRef)
  const isScrolled = y !== 0

  // This memo is an optimization to prevent re-render on every scroll change.
  // useScroll triggers a re-render on every scroll event on every y-axis change,
  // but we only want to re-render when `y === 0` changes.
  const element = useMemo(
    () => (
      <pageContext.Provider value={{scrollRef, isScrolled, maxWidth}}>
        <Box
          sx={{
            flexDirection: 'column',
            height: '100%',
            flexGrow: 1,
            overflowX: 'auto',
            minHeight: 0,
          }}
        >
          <Box
            data-testid='scroll-container'
            ref={scrollRef}
            sx={{
              overflowY: fullHeight ? 'hidden' : 'auto',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              scrollbarGutter: fullHeight ? 'unset' : 'stable',
            }}
          >
            {fullHeight ? (
              children
            ) : (
              <Box sx={{flexGrow: 1, pb: 7}}>{children}</Box>
            )}
            {footer && <PageFooter>{footer}</PageFooter>}
          </Box>
          <ScrollTop />
        </Box>
      </pageContext.Provider>
    ),
    [children, fullHeight, isScrolled, footer, maxWidth],
  )
  return element
}

const PageNavigationDrawer = styled(Drawer, {
  name: 'Page',
  slot: 'navigationDrawer',
})(() => ({
  '& > .MuiDrawer-paper': {
    padding: 0,
    height: '100%',
    display: 'flex',
    flexDirection: 'row',
    borderTop: 'none',
    borderBottom: 'none',
    maxWidth: '90vw',
  },
}))

const PageSidebar = styled('div', {
  name: 'Page',
  slot: 'sidebar',
})(({theme}) => ({
  [theme.breakpoints.up('xl')]: {
    maxWidth: theme.breakpoints.values.xl - theme.breakpoints.values.lg,
  },
}))

const PageContentWithSidebar = styled('div')(() => ({
  display: 'flex',
  flexDirection: 'column',
}))

const PageRoot = styled('div', {
  name: 'Page',
  slot: 'root',
})(() => ({
  display: 'flex',
  flexDirection: 'row',
  height: '100%',
}))

function PageFooter({children}: PropsWithChildren) {
  return (
    <Box
      component='footer'
      sx={(theme: Theme) => ({
        backgroundColor: theme.palette.background.paper,
        marginTop: theme.spacing(2),
        flexShrink: 0,
        mt: 2,
        py: 2,
      })}
    >
      <Container>{children}</Container>
    </Box>
  )
}

/**
 * The page props.
 */
export interface PageProps extends PropsWithChildren {
  /**
   * Additional responsive content that is displayed right to the page content
   * depending on screen width.
   */
  sidebar?: ReactNode
  /**
   * Footer of the page. Makes sure that the footer is always at the bottom of the
   * page content.
   */
  footer?: ReactNode
  /**
   * The page content will fill all available vertical space
   */
  fullHeight?: boolean
  /**
   * Disables the padding from the page content.
   */
  disablePadding?: boolean
  /**
   * The variant of the page layout. Can be 'page' or 'dialog'. Dialog pages
   * are used for selection dialogs and will not show the main menu.
   */
  variant?: 'page' | 'dialog'
  /**
   * The maximum width of the page content. Defaults to '1200px'.
   */
  maxWidth?: string | number
}

/**
 * Component that creates a page layout based on the passed content (`children`)
 * and `sidebar` content. Adds breadcrumbs and scroll aids.
 * Creates consistent layout for all pages in the app.
 */
export default function Page({
  sidebar,
  footer,
  fullHeight,
  disablePadding,
  children,
  variant = 'page',
  maxWidth = '1280px',
  sx = [],
}: PageProps & SxProps) {
  const theme = useTheme()
  const {allNotifications, seenIds, markAsSeen} = useSystemNotifications()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'))
  const [navigationOpen, setNavigationOpen] = useState(false)
  const handleOpenNavigation = () => setNavigationOpen(true)
  const handleCloseNavigation = () => setNavigationOpen(false)

  return (
    <PageRoot className={classes.root} sx={sx}>
      {isSmallScreen && variant === 'page' && (
        <PageNavigationDrawer
          className={classes.navigationDrawer}
          anchor='left'
          open={navigationOpen}
          onClose={handleCloseNavigation}
        >
          <MainMenu />
        </PageNavigationDrawer>
      )}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          minWidth: 0,
        }}
      >
        <PageBreadcrumbs
          maxWidth={maxWidth}
          onOpenNavigation={handleOpenNavigation}
          showNavigation={isSmallScreen}
        />
        <SystemNotifications
          notifications={allNotifications}
          seenIds={seenIds}
          disableSeen
          disablePlaceholder
          onMarkAsSeen={markAsSeen}
        />
        <PageScrollableContent
          fullHeight={fullHeight}
          footer={footer}
          maxWidth={maxWidth}
        >
          <PageContentWithSidebar
            sx={{
              flex: fullHeight ? '1 1 auto' : undefined,
              minHeight: '100%',
              paddingBottom: disablePadding ? 0 : undefined,
            }}
          >
            {children}
            {sidebar && <PageSidebar>{sidebar}</PageSidebar>}
          </PageContentWithSidebar>
        </PageScrollableContent>
      </Box>
    </PageRoot>
  )
}
