import {Box, Container, Fab, Fade, generateUtilityClasses} from '@mui/material'
import {styled} from '@mui/material/styles'
import {PropsWithChildren, ReactNode, useMemo, useRef} from 'react'

import useScroll from '../../hooks/useScroll'
import {SxProps} from '../../utils/types'
import {ArrowUpIcon} from '../misc/icons'
import PageContainer from './PageContainer'
import usePage, {pageContext} from './usePage'

const classes = generateUtilityClasses('Page', ['root'])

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
}: {
  fullHeight?: boolean
  footer?: React.ReactNode
  disablePadding?: boolean
} & PropsWithChildren) {
  return (
    <>
      {fullHeight ? (
        children
      ) : (
        <Box sx={{flexGrow: 1, pb: 7, pt: 2}}>{children}</Box>
      )}
      {footer && <PageFooter>{footer}</PageFooter>}
    </>
  )
}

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
  // backgroundColor: 'red',
  flexDirection: 'column',
}))

function PageFooter({children}: PropsWithChildren) {
  return (
    <Box component='footer' sx={{flexShrink: 0, mt: 2}}>
      <PageContainer>{children}</PageContainer>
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
   * The maximum width of the page content. Defaults to '1320px'.
   */
  maxWidth?: string | number
}

/**
 * Component that creates a page layout based on the passed content (`children`)
 * and `sidebar` content. Adds scroll aids and creates a consistent layout for
 * all pages in the app.
 *
 * Note that the breadcrumbs and the notifications are *not* part of a page:
 * they live in `AppBar`, which `App` renders above the router outlet so that
 * they are shown on every route, including those without a page layout.
 */
export default function Page({
  sidebar,
  footer,
  fullHeight,
  disablePadding,
  children,
  maxWidth = '1320px',
  sx = [],
}: PageProps & SxProps) {
  const scrollRef = useRef<HTMLElement>(null)
  const {y} = useScroll(scrollRef)
  const isScrolled = y !== 0

  const contextValue = useMemo(
    () => ({scrollRef, isScrolled, maxWidth}),
    [isScrolled, maxWidth],
  )

  return (
    <pageContext.Provider value={contextValue}>
      <Box
        className={classes.root}
        data-testid='scroll-container'
        ref={scrollRef}
        sx={[
          {
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            minWidth: 0,
            height: '100%',
            overflowX: fullHeight ? 'hidden' : 'auto',
            overflowY: fullHeight ? 'hidden' : 'auto',
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <PageScrollableContent fullHeight={fullHeight} footer={footer}>
          <PageContentWithSidebar
            sx={{
              flex: fullHeight ? '1 1 auto' : undefined,
              minHeight: fullHeight ? 0 : '100%',
              paddingBottom: disablePadding ? 0 : undefined,
            }}
          >
            {children}
            {sidebar && <PageSidebar>{sidebar}</PageSidebar>}
          </PageContentWithSidebar>
        </PageScrollableContent>
      </Box>
      <ScrollTop />
    </pageContext.Provider>
  )
}
